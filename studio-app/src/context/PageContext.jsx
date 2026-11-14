import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { demoBlocks } from "../data/demoPage";
import { BLOCK_MAP } from "../data/blocksRegistry";
import { newId } from "../lib/utils";
import { t as i18nT } from "../lib/i18n";

const KEY = "qrivy-prototype-v1";
const clone = (v) => JSON.parse(JSON.stringify(v));

const load = () => {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "null");
  } catch {
    return null;
  }
};

const normalize = (blocks) => blocks.map((b, i) => ({ ...b, order: i }));
const DEMO_SOURCE = Object.freeze({ mode: "demo" });

const PageCtx = createContext(null);

export function PageProvider({ children }) {
  const saved = load();
  const [lang, setLang] = useState(saved?.lang === "de" ? "de" : "en");
  const [theme, setTheme] = useState(saved?.theme === "light" ? "light" : "dark");
  const [editLang, setEditLang] = useState(saved?.lang === "de" ? "de" : "en");
  const [blocks, setBlocks] = useState(saved?.blocks?.length ? saved.blocks : demoBlocks);
  // What the editor shows: the demo page (kept in localStorage as before), or a
  // QRAIVY page opened read-only (connected Studio only): converted blocks in
  // memory, the original design kept separately and frozen, never stored.
  const [source, setSource] = useState(DEMO_SOURCE);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    if (source.mode !== "demo") return; // a QRAIVY page is never written to this device
    try {
      localStorage.setItem(KEY, JSON.stringify({ lang, theme, blocks: normalize(blocks) }));
    } catch {}
  }, [lang, theme, blocks, source]);

  // openQraivyPage({ page, adapted, meta }): show a QRAIVY page read-only
  const openQraivyPage = useCallback(({ page, adapted, meta }) => {
    const initial = Object.freeze(clone(adapted.blocks));
    setBlocks(clone(adapted.blocks));
    setSource(Object.freeze({ mode: "qraivy", page, original: adapted.original, report: adapted.report, meta: meta || {}, initial }));
  }, []);

  // back to the demo page as it was last saved on this device
  const openDemoPage = useCallback(() => {
    const s = load();
    setBlocks(s?.blocks?.length ? s.blocks : clone(demoBlocks));
    setSource(DEMO_SOURCE);
  }, []);

  const updateBlock = useCallback((id, patch) => {
    setBlocks((bs) =>
      bs.map((b) =>
        b.id === id
          ? { ...b, ...(typeof patch === "function" ? patch(b) : patch) }
          : b
      )
    );
  }, []);

  const setContent = useCallback((id, key, value) => {
    setBlocks((bs) =>
      bs.map((b) =>
        b.id === id ? { ...b, content: { ...b.content, [key]: value } } : b
      )
    );
  }, []);

  const moveBlock = useCallback((activeId, overId) => {
    setBlocks((bs) => {
      const from = bs.findIndex((b) => b.id === activeId);
      const to = bs.findIndex((b) => b.id === overId);
      if (from < 0 || to < 0 || from === to) return bs;
      const copy = [...bs];
      const [moved] = copy.splice(from, 1);
      copy.splice(to, 0, moved);
      return normalize(copy);
    });
  }, []);

  const addBlock = useCallback((type) => {
    const meta = BLOCK_MAP[type];
    // new blocks start with demo content: never added to a QRAIVY page
    if (!meta || source.mode !== "demo") return null;
    const nb = {
      id: newId(),
      type,
      variant: meta.variants[0].key,
      visible: true,
      content: meta.makeDefault(),
      order: 0,
    };
    setBlocks((bs) => normalize([...bs, nb]));
    return nb;
  }, [source]);

  const removeBlock = useCallback((id) => {
    setBlocks((bs) => normalize(bs.filter((b) => b.id !== id)));
  }, []);

  const toggleVisible = useCallback((id) => {
    setBlocks((bs) =>
      bs.map((b) =>
        b.id === id ? { ...b, visible: b.visible === false } : b
      )
    );
  }, []);

  const resetAll = useCallback(() => {
    if (source.mode === "qraivy") {
      // a QRAIVY page: discard the unsaved in-memory changes (back to the page as loaded)
      setBlocks(clone(source.initial));
      return;
    }
    setBlocks(clone(demoBlocks));
    setTheme("dark");
    setLang("en");
    setEditLang("en");
  }, [source]);

  const value = useMemo(
    () => ({
      lang, setLang,
      theme, setTheme,
      editLang, setEditLang,
      blocks,
      updateBlock, setContent, moveBlock, addBlock, removeBlock, toggleVisible, resetAll,
      source, openQraivyPage, openDemoPage,
      t: (k) => i18nT(k, lang),
    }),
    [lang, theme, editLang, blocks, updateBlock, setContent, moveBlock, addBlock, removeBlock, toggleVisible, resetAll, source, openQraivyPage, openDemoPage]
  );

  return <PageCtx.Provider value={value}>{children}</PageCtx.Provider>;
}

export const usePage = () => useContext(PageCtx);
