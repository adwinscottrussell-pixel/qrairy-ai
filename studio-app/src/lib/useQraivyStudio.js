// The connected Studio (a host listed in config/connection.js): QRAIVY sign-in,
// the signed-in owner's page list, opening one page, and (E4) Save Draft in schema version 2.
// In demo mode (every other host) this hook does nothing at all: no script,
// no request, no state change.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createAuth } from "./auth";
import { createStudioApi, isValidSlug } from "./studioApi";
import { adaptDesign } from "./qraivyAdapter";
import { fromV2Document, toV2Document, unsupportedBlocks } from "./emergentDoc";
import { buildNativeDocument } from "./nativePage";
import { checkFile } from "./imageGuide";

// auth:  "off" (demo) | "loading" | "unavailable" | "signedOut" | "signedIn"
// pages: { state: "idle" | "loading" | "ok" | <api state>, list }
// open:  { state: "idle" | "loading" | "ok" | <api state> | "unsupported", slug }
// save:  { state: "idle" | "saving" | "saved" | "confirm" | "conflict" | "invalid" | "unverified" | <api state>, errors }
export function useQraivyStudio({ connection, openQraivyPage, openDemoPage, markSaved, initialSlug }) {
  const connected = connection && connection.mode === "connected";
  const auth = useMemo(() => (connected ? createAuth({ publishableKey: connection.publishableKey }) : null), [connected, connection]);
  const api = useMemo(
    () => (connected && auth ? createStudioApi({ api: connection.api, getToken: auth.getToken }) : null),
    [connected, auth, connection]
  );

  const [authState, setAuthState] = useState(connected ? "loading" : "off");
  const [expired, setExpired] = useState(false);
  const [pages, setPages] = useState({ state: "idle", list: [] });
  const [open, setOpen] = useState({ state: "idle", slug: null });
  const [save, setSave] = useState({ state: "idle" });
  // E4B: { state: "idle" | "creating" | "created" | "draft_limit" | "rate_limit" | "invalid" | <api state>, ... }
  const [create, setCreate] = useState({ state: "idle" });
  const creating = useRef(false);
  const saving = useRef(false);
  // counts session changes (sign in, sign out, other account), so the Studio can return to the page list
  const [sessionEpoch, setSessionEpoch] = useState(0);
  const pagesSeq = useRef(0);
  const openSeq = useRef(0);
  const bump = () => { pagesSeq.current++; openSeq.current++; };
  const pendingSlug = useRef(isValidSlug(initialSlug) ? initialSlug : null);

  const signedOutNow = useCallback(
    (isExpired) => {
      bump(); // drop any answer still on its way
      setExpired(!!isExpired);
      setAuthState("signedOut");
      setPages({ state: "idle", list: [] });
      setOpen({ state: "idle", slug: null });
      setSave({ state: "idle" });
      setCreate({ state: "idle" });
      openDemoPage(); // the customer page leaves memory
    },
    [openDemoPage]
  );

  const handle = useCallback(
    (r) => {
      if (r.state === "signin") {
        signedOutNow(true);
        return false;
      }
      return true;
    },
    [signedOutNow]
  );

  const refreshPages = useCallback(async () => {
    if (!api) return;
    const seq = ++pagesSeq.current;
    setPages((p) => ({ state: "loading", list: p.list }));
    const r = await api.listPages();
    if (seq !== pagesSeq.current || !handle(r)) return;
    setPages(r.state === "ok" ? { state: "ok", list: r.pages } : { state: r.state, list: [] });
  }, [api, handle]);

  const openPage = useCallback(
    async (slug) => {
      if (!api) return false;
      const seq = ++openSeq.current;
      setOpen({ state: "loading", slug });
      const r = await api.loadPage(slug);
      if (seq !== openSeq.current || !handle(r)) return false;
      if (r.state !== "ok") {
        setOpen({ state: r.state, slug, error: r.error });
        return false;
      }
      // E4: a draft saved in the new format opens as saved; a v1 draft or a legacy page goes through the adapter
      const isV2 = r.result.schemaVersion === 2 || (r.result.design && r.result.design.schemaVersion === 2);
      const adapted = isV2 ? fromV2Document(r.result.design) : adaptDesign(r.result, r.result.page);
      // E4B: a page created in the new Studio (no original from an older builder)
      const native = isV2 && !!adapted.ok && !r.result.design.preservedV1;
      if (!adapted.ok) {
        setOpen({ state: "unsupported", slug, error: adapted.reason });
        return false;
      }
      const p = r.result.page || {};
      openQraivyPage({
        page: { slug, name: typeof p.name === "string" ? p.name : slug, live: p.live === true, status: typeof p.status === "string" ? p.status : "" },
        adapted,
        meta: { source: r.result.source === "draft" ? "draft" : "legacy_import", revision: r.result.revision ?? null, schemaVersion: isV2 ? 2 : 1, savedAt: r.result.savedAt || null, native },
      });
      setSave({ state: "idle" });
      setOpen({ state: "ok", slug });
      return true;
    },
    [api, handle, openQraivyPage]
  );

  // E4: Save Draft. blocks: the editor's blocks; source: PageContext.source (the open QRAIVY page).
  // confirm: the owner confirmed the first save in the new format (v1 draft or legacy page -> schema version 2).
  const saveDraft = useCallback(
    async ({ blocks, source, confirm }) => {
      if (!api || !source || source.mode !== "qraivy" || saving.current) return false;
      const bad = unsupportedBlocks(blocks);
      if (bad.length) {
        setSave({ state: "invalid", error: "block_type_not_allowed", errors: bad.map((b) => ({ path: b.id, code: "block_type_not_allowed" })) });
        return false;
      }
      const first = source.meta.schemaVersion !== 2;
      if (first && !confirm) {
        setSave({ state: "confirm" });
        return false;
      }
      saving.current = true;
      const seq = openSeq.current; // a page switch or sign-out meanwhile drops the answer
      setSave({ state: "saving" });
      const design = toV2Document(blocks, { language: source.language });
      let r;
      try {
        r = await api.saveDraft(source.page.slug, { design, baseRevision: source.meta.revision ?? null, confirmConversion: first ? true : undefined });
      } finally {
        saving.current = false;
      }
      if (seq !== openSeq.current || !handle(r)) return false;
      if (r.state === "saved") {
        markSaved({ blocks, revision: r.revision, savedAt: r.savedAt });
        setSave({ state: "saved", savedAt: r.savedAt, converted: r.converted });
        return true;
      }
      setSave({ state: r.state, error: r.error, errors: r.errors || [], currentRevision: r.currentRevision ?? null });
      return false;
    },
    [api, handle, markSaved]
  );
  const clearSaveState = useCallback(() => setSave({ state: "idle" }), []);

  // E4B: create a native Studio V3 page from a template (or blank) and open it. One requestId per decision: a
  // retry of the same decision (requestId) returns the same page, never a second one.
  const createPage = useCallback(
    async ({ templateId, name, language, requestId }) => {
      if (!api || creating.current) return false;
      const built = buildNativeDocument(templateId, { name, language, cloudName: connection.cloudName });
      if (!built) {
        setCreate({ state: "invalid", error: "invalid_name" });
        return false;
      }
      creating.current = true;
      const seq = ++openSeq.current;
      setCreate({ state: "creating" });
      let r;
      try {
        r = await api.createDraft({ name: name.trim(), language, kind: built.kind, design: built.design, origin: { source: "studio-v3", template: templateId, language }, requestId });
      } finally {
        creating.current = false;
      }
      if (seq !== openSeq.current || !handle(r)) return false;
      if (r.state !== "created") {
        setCreate({ state: r.state, error: r.error, errors: r.errors || [], limit: r.limit ?? null, retryAfterSeconds: r.retryAfterSeconds ?? null });
        return false;
      }
      const adapted = fromV2Document(r.design);
      if (!adapted.ok) {
        setCreate({ state: "error" });
        return false;
      }
      const p = r.page;
      openQraivyPage({
        page: { slug: p.slug, name: typeof p.name === "string" ? p.name : p.slug, live: p.live === true, status: typeof p.status === "string" ? p.status : "draft" },
        adapted,
        meta: { source: "draft", revision: r.revision, schemaVersion: 2, savedAt: null, native: true },
      });
      setSave({ state: "idle" });
      setOpen({ state: "ok", slug: p.slug });
      setCreate({ state: "created", slug: p.slug, replayed: r.replayed });
      refreshPages();
      return p.slug;
    },
    [api, handle, openQraivyPage, refreshPages, connection]
  );
  const clearCreateState = useCallback(() => setCreate({ state: "idle" }), []);

  // E5: upload one image for the open page. Checked here first (type, size) so nothing doomed is sent; the server
  // checks everything again. Stores only: the image enters the draft with the next Save Draft.
  const uploadImage = useCallback(
    async (slug, file) => {
      if (!api) return { state: "error" };
      const bad = checkFile(file);
      if (bad) return { state: bad, local: true };
      const seq = openSeq.current;
      const r = await api.uploadImage(slug, file);
      if (seq !== openSeq.current) return { state: "aborted" }; // another page (or signed out) meanwhile
      if (!handle(r)) return { state: "signin" };
      return r;
    },
    [api, handle]
  );

  // sign-in state: on load, and whenever the session changes (sign in, sign out, another account)
  useEffect(() => {
    if (!auth) return undefined;
    let alive = true;
    const check = async () => {
      const ok = await auth.ready();
      if (!alive) return;
      if (!ok) {
        setAuthState("unavailable");
        return;
      }
      if (auth.isSignedIn()) {
        setExpired(false);
        setAuthState("signedIn");
      } else {
        signedOutNow(false);
      }
    };
    check();
    const off = auth.onChange(() => {
      // a different session (or none): nothing of the previous account may stay on screen
      bump();
      setPages({ state: "idle", list: [] });
      setOpen({ state: "idle", slug: null });
      setSave({ state: "idle" });
      openDemoPage();
      setSessionEpoch((n) => n + 1);
      check();
    });
    return () => {
      alive = false;
      off();
    };
  }, [auth, signedOutNow, openDemoPage]);

  // signed in: list the pages, then open the page named in the address, if any
  useEffect(() => {
    if (authState !== "signedIn") return;
    refreshPages().then(() => {
      const slug = pendingSlug.current;
      pendingSlug.current = null;
      if (slug) openPage(slug);
    });
    // sessionEpoch: a different account while staying signed in lists that account's pages
  }, [authState, sessionEpoch, refreshPages, openPage]);

  const signIn = useCallback(() => {
    if (auth) auth.signIn();
  }, [auth]);
  const signOut = useCallback(async () => {
    if (!auth) return;
    await auth.signOut();
    signedOutNow(false);
  }, [auth, signedOutNow]);

  const showDemo = useCallback(() => {
    openSeq.current++;
    setOpen({ state: "idle", slug: null });
    setSave({ state: "idle" });
    openDemoPage();
  }, [openDemoPage]);

  return { connected, sessionEpoch, authState, expired, pages, open, save, saveDraft, clearSaveState, create, createPage, clearCreateState, uploadImage, refreshPages, openPage, signIn, signOut, showDemo };
}
