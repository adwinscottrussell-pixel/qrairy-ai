import { useRef, useState } from "react";
import { AlignLeft, AlignCenter, AlignRight, ChevronUp, ChevronDown, Trash2, Plus, Copy, Image as ImageIcon, Check } from "lucide-react";
import { LIBRARY } from "../../data/imageLibrary";
import { FONT_OPTIONS } from "../../data/blocksRegistry";
import { usePage } from "../../context/PageContext";
import { cn, tx } from "../../lib/utils";
import { useUploader } from "../../lib/uploadContext";
import { QraivyImageField, QraivyGalleryField } from "./QraivyImageFields";
import { safeLink } from "../../lib/links";

const inputCls =
  "w-full rounded-xl bg-qr-bg/60 border border-line px-3 py-2.5 text-[13px] outline-none focus:border-qr-sun transition-colors placeholder:text-qr-dim/60";

export function Field({ label, children }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-qr-dim">{label}</span>
      {children}
    </div>
  );
}

function asBi(value) {
  if (value && typeof value === "object") return value;
  return { en: typeof value === "string" ? value : "", de: "" };
}

function TextField({ value, onChange, multiline = false, placeholder }) {
  const { editLang } = usePage();
  const v = asBi(value);
  return multiline ? (
    <textarea
      rows={3}
      value={v[editLang] ?? ""}
      onChange={(e) => onChange({ ...v, [editLang]: e.target.value })}
      placeholder={placeholder}
      className={cn(inputCls, "resize-none leading-relaxed")}
      data-testid="field-textarea"
    />
  ) : (
    <input
      value={v[editLang] ?? ""}
      onChange={(e) => onChange({ ...v, [editLang]: e.target.value })}
      placeholder={placeholder}
      className={inputCls}
      data-testid="field-text-input"
    />
  );
}

function ImagePicker({ value, onChange, block }) {
  const [open, setOpen] = useState(false);
  const { lang, source, t } = usePage();
  const uploader = useUploader();
  // a QRAIVY page: never the demo image library; E5: block images (Hero) are uploaded to the account's own folder
  const qraivy = source && source.mode === "qraivy";
  if (qraivy && uploader && block) return <QraivyImageField value={value} onChange={onChange} block={block} />;
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <div className="w-12 h-12 rounded-lg overflow-hidden border border-line bg-qr-surface2 shrink-0">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : null}
        </div>
        {qraivy ? (
          <span className="flex-1 text-[11.5px] text-qr-dim" data-testid="qraivy-images-later">{t("qraivy.imagesLater")}</span>
        ) : (
        <button
          onClick={() => setOpen(!open)}
          data-testid="image-picker-toggle"
          className="flex-1 rounded-xl border border-line bg-qr-bg/60 px-3 py-2.5 text-[12.5px] flex items-center gap-2 transition-colors hover:border-qr-sun"
        >
          <ImageIcon className="w-4 h-4 text-qr-dim" />
          {open ? "Close library" : "Choose image"}
        </button>
        )}
      </div>
      {open && !qraivy ? (
        <div className="grid grid-cols-4 gap-1.5 max-h-56 overflow-y-auto rounded-xl border border-line bg-qr-bg/40 p-2">
          {LIBRARY.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                onChange(img.url);
                setOpen(false);
              }}
              title={tx(img.label, lang)}
              data-testid={`library-image-${i}`}
              className={cn(
                "aspect-square rounded-md overflow-hidden border-2 transition-colors",
                value === img.url ? "border-qr-sun" : "border-transparent hover:border-qr-sun/50"
              )}
            >
              <img src={img.url} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      ) : null}
      <input
        value={value || ""}
        onChange={(e) => onChange(e.target.value)}
        placeholder="https://…"
        className={cn(inputCls, "font-mono text-[11px]")}
        data-testid="image-url-input"
      />
    </div>
  );
}

function ImagesEditor({ value = [], onChange, block }) {
  const [open, setOpen] = useState(false);
  const { source, t } = usePage();
  const uploader = useUploader();
  const qraivy = source && source.mode === "qraivy";
  // E5: a QRAIVY page's gallery uploads to the account's own folder
  if (qraivy && uploader && block) return <QraivyGalleryField value={value} onChange={onChange} block={block} />;
  const items = Array.isArray(value) ? value : [];
  const set = (next) => onChange(next);
  return (
    <div className="flex flex-col gap-2">
      <div className="grid grid-cols-2 gap-2">
        {items.map((url, i) => (
          <div key={i} className="relative rounded-xl overflow-hidden border border-line aspect-[4/3]" data-testid={`gallery-edit-image-${i}`}>
            {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-qr-surface2" />}
            <div className="absolute inset-x-0 bottom-0 p-1.5 flex items-center justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent">
              <button
                onClick={() => i > 0 && set([...items.slice(0, i - 1), items[i], items[i - 1], ...items.slice(i + 1)])}
                data-testid={`gallery-move-up-${i}`}
                className="w-6 h-6 rounded-md bg-black/50 backdrop-blur text-white flex items-center justify-center"
              >
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => i < items.length - 1 && set([...items.slice(0, i), items[i + 1], items[i], ...items.slice(i + 2)])}
                data-testid={`gallery-move-down-${i}`}
                className="w-6 h-6 rounded-md bg-black/50 backdrop-blur text-white flex items-center justify-center"
              >
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => set(items.filter((_, j) => j !== i))}
                data-testid={`gallery-remove-${i}`}
                className="w-6 h-6 rounded-md bg-black/50 backdrop-blur text-white flex items-center justify-center"
              >
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
      {qraivy ? (
        <div className="text-[11.5px] text-qr-dim" data-testid="qraivy-images-later">{t("qraivy.imagesLater")}</div>
      ) : open ? (
        <div className="grid grid-cols-4 gap-1.5 max-h-56 overflow-y-auto rounded-xl border border-line bg-qr-bg/40 p-2">
          {LIBRARY.map((img, i) => (
            <button
              key={i}
              onClick={() => {
                set([...items, img.url]);
                setOpen(false);
              }}
              data-testid={`library-add-image-${i}`}
              className="aspect-square rounded-md overflow-hidden border-2 border-transparent hover:border-qr-sun/50"
            >
              <img src={img.url} alt="" className="w-full h-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={() => setOpen(true)}
          data-testid="gallery-add-image"
          className="rounded-xl border border-dashed border-line py-2.5 text-[12px] text-qr-dim flex items-center justify-center gap-2 transition-colors hover:border-qr-sun hover:text-qr-sun"
        >
          <Plus className="w-4 h-4" /> Add image
        </button>
      )}
    </div>
  );
}

function Slider({ value, onChange, min = 0, max = 100, unit = "" }) {
  return (
    <div className="flex items-center gap-3">
      <input
        type="range"
        min={min}
        max={max}
        value={Number(value) || min}
        onChange={(e) => onChange(Number(e.target.value))}
        data-testid="field-slider"
        className="flex-1"
      />
      <span className="w-14 text-right font-mono text-[11px] text-qr-dim">
        {Number(value) || min}
        {unit}
      </span>
    </div>
  );
}

function AlignPicker({ value, onChange }) {
  const opts = [
    { key: "left", icon: AlignLeft },
    { key: "center", icon: AlignCenter },
    { key: "right", icon: AlignRight },
  ];
  return (
    <div className="flex gap-1.5">
      {opts.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          data-testid={`align-${o.key}`}
          className={cn(
            "flex-1 h-10 rounded-xl border flex items-center justify-center transition-colors",
            value === o.key ? "border-qr-sun text-qr-sun bg-qr-sun/10" : "border-line text-qr-dim hover:border-qr-dim"
          )}
        >
          <o.icon className="w-4 h-4" />
        </button>
      ))}
    </div>
  );
}

function Chips({ options, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {options.map((o) => (
        <button
          key={o.key}
          onClick={() => onChange(o.key)}
          data-testid={`chip-${o.key}`}
          className={cn(
            "rounded-full border px-3 py-1.5 text-[12px] transition-colors",
            value === o.key
              ? "border-qr-sun text-qr-sun bg-qr-sun/10"
              : "border-line text-qr-dim hover:border-qr-dim"
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}

function FontPicker({ value, onChange }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {FONT_OPTIONS.map((f) => (
        <button
          key={f.key}
          onClick={() => onChange(f.key)}
          data-testid={`font-option-${f.key}`}
          className={cn(
            "rounded-xl border p-3 text-left transition-colors",
            value === f.key ? "border-qr-sun bg-qr-sun/10" : "border-line hover:border-qr-dim"
          )}
        >
          <span className="block text-[20px] leading-none mb-1.5" style={{ fontFamily: f.css }}>
            Nova
          </span>
          <span className="flex items-center gap-1 font-mono text-[9px] uppercase tracking-[0.14em] text-qr-dim">
            {f.label}
            {value === f.key ? <Check className="w-3 h-3 text-qr-sun" /> : null}
          </span>
        </button>
      ))}
    </div>
  );
}

function Toggle({ checked, onChange }) {
  return (
    <button
      onClick={() => onChange(!checked)}
      data-testid="field-toggle"
      className={cn(
        "w-11 h-6 rounded-full border transition-colors relative",
        checked ? "bg-qr-sun border-qr-sun" : "bg-qr-bg border-line"
      )}
    >
      <span
        className={cn(
          "absolute top-0.5 w-[18px] h-[18px] rounded-full bg-white transition-transform duration-200",
          checked ? "translate-x-[22px]" : "translate-x-[3px]"
        )}
      />
    </button>
  );
}

// E6.2: `block` is the block the list belongs to, so an image inside a list item (e.g. a Links list picture) uses the
// same upload and Image Guide as the block's own images on a QRAIVY page
// E6.3.1: editor-only card ids. They live in the open editor only (never in the page document or the API payload),
// follow each card through move, duplicate and remove (so local state such as an upload stays with its card) and
// are created again whenever the editor is opened.
const CARD_SESSION = Math.random().toString(36).slice(2, 8); // new on every page load
let cardSeq = 0;
const newCardId = () => `card-${CARD_SESSION}-${++cardSeq}`;
const copyItem = (item) => JSON.parse(JSON.stringify(item)); // plain JSON content: an independent deep copy

function ListEditor({ items = [], onChange, itemFields, block, max, duplicate = false }) {
  const { editLang: itemLang, t, source } = usePage();
  const arr = Array.isArray(items) ? items : [];
  // QRAIVY pages only (the NOVA demo keeps its list editor exactly as before)
  const qraivy = !!(source && source.mode === "qraivy");
  const canDuplicate = qraivy && duplicate;
  const limit = qraivy && max ? max : Infinity;
  const full = arr.length >= limit;
  const ids = useRef([]);
  // the list was replaced from outside (opened, reloaded): new ids for any card the editor has not seen
  if (ids.current.length !== arr.length) ids.current = arr.map((_, i) => ids.current[i] || newCardId());
  const set = (next, nextIds) => {
    ids.current = nextIds;
    onChange(next);
  };
  const update = (i, key, val) => onChange(arr.map((it, j) => (j === i ? { ...it, [key]: val } : it)));
  const move = (i, dir) => {
    const j = i + dir;
    if (j < 0 || j >= arr.length) return;
    const copy = [...arr], cid = [...ids.current];
    [copy[i], copy[j]] = [copy[j], copy[i]];
    [cid[i], cid[j]] = [cid[j], cid[i]];
    set(copy, cid);
  };
  const add = () => {
    if (full) return;
    const blank = {};
    itemFields.forEach((f) => {
      blank[f.key] = f.type === "text" || f.type === "textarea" ? { en: "", de: "" } : f.type === "toggle" ? false : "";
    });
    set([...arr, blank], [...ids.current, newCardId()]);
  };
  const dup = (i) => {
    if (full) return;
    set([...arr.slice(0, i + 1), copyItem(arr[i]), ...arr.slice(i + 1)], [...ids.current.slice(0, i + 1), newCardId(), ...ids.current.slice(i + 1)]);
  };
  const remove = (i) => set(arr.filter((_, j) => j !== i), ids.current.filter((_, j) => j !== i));

  return (
    <div className="flex flex-col gap-2.5">
      {arr.map((item, i) => (
        <div key={ids.current[i]} className="rounded-xl border border-line bg-qr-bg/40 p-3 flex flex-col gap-3" data-testid={`list-item-${i}`} {...(canDuplicate ? { "data-card-id": ids.current[i] } : {})}>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-qr-sun">{String(i + 1).padStart(2, "0")}</span>
            <div className="ml-auto flex gap-1">
              {canDuplicate ? (
                <button
                  onClick={() => dup(i)}
                  disabled={full}
                  title={full ? t("list.limit").replace("{n}", limit) : t("list.duplicate")}
                  aria-label={t("list.duplicate")}
                  data-testid={`list-duplicate-${i}`}
                  className="w-7 h-7 rounded-lg border border-line flex items-center justify-center text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors disabled:opacity-40 disabled:pointer-events-none"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              ) : null}
              <button onClick={() => move(i, -1)} data-testid={`list-move-up-${i}`} className="w-7 h-7 rounded-lg border border-line flex items-center justify-center text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors">
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => move(i, 1)} data-testid={`list-move-down-${i}`} className="w-7 h-7 rounded-lg border border-line flex items-center justify-center text-qr-dim hover:text-qr-sun hover:border-qr-sun transition-colors">
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => remove(i)} data-testid={`list-remove-${i}`} className="w-7 h-7 rounded-lg border border-line flex items-center justify-center text-qr-dim hover:text-qr-rose hover:border-qr-rose transition-colors">
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
          {itemFields.map((f) => (
            <Field key={f.key} label={tx(f.label, itemLang)}>
              <FieldControl field={f} value={item[f.key]} onChange={(v) => update(i, f.key, v)} block={block} />
            </Field>
          ))}
        </div>
      ))}
      <button
        onClick={add}
        disabled={full}
        data-testid="list-add-item"
        className="rounded-xl border border-dashed border-line py-2.5 text-[12px] text-qr-dim flex items-center justify-center gap-2 transition-colors hover:border-qr-sun hover:text-qr-sun disabled:opacity-40 disabled:pointer-events-none"
      >
        <Plus className="w-4 h-4" /> {t("common.addItem")}
      </button>
      {full ? <span className="text-[11px] leading-snug text-qr-dim" data-testid="list-limit">{t("list.limit").replace("{n}", limit)}</span> : null}
    </div>
  );
}

export function FieldControl({ field, value, onChange, block }) {
  const { editLang, source, t } = usePage();
  switch (field.type) {
    case "text":
      return <TextField value={value} onChange={onChange} />;
    case "textarea":
      return <TextField value={value} onChange={onChange} multiline />;
    case "plain":
    case "url": {
      const input = (
        <input
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          placeholder={field.type === "url" ? "https://…" : ""}
          className={cn(inputCls, "font-mono text-[11.5px]")}
          data-testid="field-plain-input"
        />
      );
      // E6.2: a QRAIVY page only keeps links the server accepts (lib/links.js); say so while typing, before Save Draft.
      // The input stays the first child in both cases, so it is never remounted (focus stays while typing).
      const bad = field.type === "url" && source && source.mode === "qraivy" && typeof value === "string" && value !== "" && !safeLink(value);
      return (
        <>
          {input}
          {bad ? <span className="text-[11px] leading-snug text-qr-rose" data-testid="field-url-invalid">{t("qraivy.link.invalid")}</span> : null}
        </>
      );
    }
    case "date":
      return (
        <input
          type="date"
          value={value ?? ""}
          onChange={(e) => onChange(e.target.value)}
          className={cn(inputCls, "font-mono text-[12px]")}
          data-testid="field-date-input"
        />
      );
    case "image":
      return <ImagePicker value={value} onChange={onChange} block={block} />;
    case "images":
      return <ImagesEditor value={value} onChange={onChange} block={block} />;
    case "slider":
      return <Slider value={value} onChange={onChange} min={field.min} max={field.max} unit={field.unit} />;
    case "font":
      return <FontPicker value={value} onChange={onChange} />;
    case "align":
      return <AlignPicker value={value} onChange={onChange} />;
    case "chips":
      return <Chips options={field.options.map((o) => ({ key: o.key, label: tx(o.label, editLang) }))} value={value} onChange={onChange} />;
    case "toggle":
      return <Toggle checked={!!value} onChange={onChange} />;
    case "list":
      return <ListEditor items={value} onChange={onChange} itemFields={field.itemFields || []} block={block} max={field.max} duplicate={!!field.duplicate} />;
    default:
      return null;
  }
}
