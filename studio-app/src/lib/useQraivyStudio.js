// The connected Studio (a host listed in config/connection.js): QRAIVY sign-in,
// the signed-in owner's page list, opening one page, and (E4) Save Draft in schema version 2.
// In demo mode (every other host) this hook does nothing at all: no script,
// no request, no state change.
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createAuth } from "./auth";
import { createStudioApi, isValidSlug } from "./studioApi";
import { adaptDesign } from "./qraivyAdapter";
import { fromV2Document, toV2Document, unsupportedBlocks } from "./emergentDoc";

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
      if (!adapted.ok) {
        setOpen({ state: "unsupported", slug, error: adapted.reason });
        return false;
      }
      const p = r.result.page || {};
      openQraivyPage({
        page: { slug, name: typeof p.name === "string" ? p.name : slug, live: p.live === true, status: typeof p.status === "string" ? p.status : "" },
        adapted,
        meta: { source: r.result.source === "draft" ? "draft" : "legacy_import", revision: r.result.revision ?? null, schemaVersion: isV2 ? 2 : 1, savedAt: r.result.savedAt || null },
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

  return { connected, sessionEpoch, authState, expired, pages, open, save, saveDraft, clearSaveState, refreshPages, openPage, signIn, signOut, showDemo };
}
