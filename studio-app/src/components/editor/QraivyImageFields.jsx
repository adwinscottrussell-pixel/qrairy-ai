// E5: image fields on a QRAIVY page (Hero portrait, Gallery images): Upload, Replace, Remove, Preview + Image Guide.
// Uploading only STORES the picture in the account's own folder (POST /studio/pages/:slug/images); it enters the
// draft through the field value and is kept only by the next Save Draft (the server checks ownership again).
// Remove only takes the picture out of the draft: nothing is ever deleted from storage, so a starter photo or an
// image used elsewhere can never be lost.
import { useRef, useState } from "react";
import { Upload, RefreshCw, Trash2, Loader2, ChevronUp, ChevronDown, AlertTriangle } from "lucide-react";
import { usePage } from "../../context/PageContext";
import { useUploader } from "../../lib/uploadContext";
import { UPLOAD_TYPES, imageSpecs, smallerThan } from "../../lib/imageGuide";
import { isAiStarterPhoto, AI_LABEL } from "../../lib/nativePage";
import ImageGuide from "./ImageGuide";
import { cn } from "../../lib/utils";

const ACCEPT = UPLOAD_TYPES.join(",");
const btn = "inline-flex items-center gap-1.5 rounded-xl border border-line px-3 py-2 text-[12px] font-medium transition-colors";

// one hidden file input + the upload call; reports { ok, url, master } or an error code
function useUpload() {
  const uploader = useUploader();
  const input = useRef(null);
  const [state, setState] = useState({ state: "idle" });
  const pick = () => input.current && input.current.click();
  const run = async (file) => {
    setState({ state: "uploading" });
    const r = await uploader.upload(file);
    if (r.state === "uploaded") {
      setState({ state: "idle" });
      return r.image;
    }
    setState({ state: r.state === "aborted" ? "idle" : r.state, retryAfter: r.retryAfter });
    return null;
  };
  return { input, pick, run, state, setState, available: !!uploader };
}

function UploadError({ state }) {
  const { t } = usePage();
  if (["idle", "uploading"].includes(state.state)) return null;
  return (
    <div className="flex items-start gap-1.5 rounded-lg border border-qr-rose/40 bg-qr-rose/10 px-2.5 py-2 text-[11.5px]" data-testid={`upload-error-${state.state}`}>
      <AlertTriangle className="w-3.5 h-3.5 text-qr-rose shrink-0 mt-0.5" />
      <span>{t(`upload.${state.state}`) === `upload.${state.state}` ? t("upload.error") : t(`upload.${state.state}`)}</span>
    </div>
  );
}

export function QraivyImageField({ value, onChange, block }) {
  const { t, source } = usePage();
  const u = useUpload();
  const [hint, setHint] = useState(false);
  const spec = imageSpecs(block.type, block.variant)[0];
  const onFile = async (e) => {
    const file = e.target.files && e.target.files[0];
    e.target.value = "";
    if (!file) return;
    const img = await u.run(file);
    if (img) {
      onChange(img.url);
      setHint(smallerThan(spec, img.master));
    }
  };
  const busy = u.state.state === "uploading";
  return (
    <div className="flex flex-col gap-2" data-testid="qraivy-image-field">
      <div className="flex items-center gap-2.5">
        <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-line bg-qr-surface2 shrink-0" data-testid="qraivy-image-preview">
          {value ? <img src={value} alt="" className="w-full h-full object-cover" /> : null}
          {busy ? (
            <span className="absolute inset-0 flex items-center justify-center bg-black/50">
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            </span>
          ) : null}
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={u.pick} disabled={busy} data-testid={value ? "image-replace" : "image-upload"} className={cn(btn, "text-qr-ink hover:border-qr-sun disabled:opacity-50")}>
            {value ? <RefreshCw className="w-3.5 h-3.5" /> : <Upload className="w-3.5 h-3.5" />}
            {busy ? t("upload.uploading") : value ? t("upload.replace") : t("upload.upload")}
          </button>
          {value ? (
            <button onClick={() => { onChange(""); setHint(false); }} disabled={busy} data-testid="image-remove" className={cn(btn, "text-qr-dim hover:text-qr-rose hover:border-qr-rose disabled:opacity-50")}>
              <Trash2 className="w-3.5 h-3.5" /> {t("upload.remove")}
            </button>
          ) : null}
        </div>
        <input ref={u.input} type="file" accept={ACCEPT} className="hidden" onChange={onFile} data-testid="image-file-input" />
      </div>
      {value && isAiStarterPhoto(value) ? <div className="text-[11px] text-qr-dim">{AI_LABEL} · {t("upload.starterNote")}</div> : null}
      {hint ? <div className="text-[11px] text-qr-gold" data-testid="image-small-hint">{t("upload.smallHint")}</div> : null}
      <UploadError state={u.state} />
      <ImageGuide block={block} pageName={source.page ? source.page.name : ""} />
    </div>
  );
}

const MAX_GALLERY = 24; // the server's limit (lpV3/coreV2.js)

export function QraivyGalleryField({ value, onChange, block }) {
  const { t, source } = usePage();
  const u = useUpload();
  const items = Array.isArray(value) ? value : [];
  const set = (next) => onChange(next);
  const onFile = async (e) => {
    const files = Array.from(e.target.files || []);
    e.target.value = "";
    let next = items.slice();
    for (const file of files) {
      if (next.length >= MAX_GALLERY) break;
      const img = await u.run(file);
      if (!img) break; // the error is shown; the rest is not uploaded
      next = [...next, img.url];
      set(next);
    }
  };
  const busy = u.state.state === "uploading";
  return (
    <div className="flex flex-col gap-2" data-testid="qraivy-gallery-field">
      <div className="grid grid-cols-2 gap-2">
        {items.map((url, i) => (
          <div key={i} className="relative rounded-xl overflow-hidden border border-line aspect-[4/3]" data-testid={`gallery-edit-image-${i}`}>
            {url ? <img src={url} alt="" className="w-full h-full object-cover" /> : <div className="w-full h-full bg-qr-surface2" />}
            <div className="absolute inset-x-0 bottom-0 p-1.5 flex items-center justify-end gap-1 bg-gradient-to-t from-black/60 to-transparent">
              <button onClick={() => i > 0 && set([...items.slice(0, i - 1), items[i], items[i - 1], ...items.slice(i + 1)])} data-testid={`gallery-move-up-${i}`} className="w-6 h-6 rounded-md bg-black/50 backdrop-blur text-white flex items-center justify-center">
                <ChevronUp className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => i < items.length - 1 && set([...items.slice(0, i), items[i + 1], items[i], ...items.slice(i + 2)])} data-testid={`gallery-move-down-${i}`} className="w-6 h-6 rounded-md bg-black/50 backdrop-blur text-white flex items-center justify-center">
                <ChevronDown className="w-3.5 h-3.5" />
              </button>
              <button onClick={() => set(items.filter((_, j) => j !== i))} data-testid={`gallery-remove-${i}`} className="w-6 h-6 rounded-md bg-black/50 backdrop-blur text-white flex items-center justify-center">
                <Trash2 className="w-3 h-3" />
              </button>
            </div>
          </div>
        ))}
      </div>
      <button
        onClick={u.pick}
        disabled={busy || items.length >= MAX_GALLERY}
        data-testid="gallery-upload"
        className="rounded-xl border border-dashed border-line py-2.5 text-[12px] text-qr-dim flex items-center justify-center gap-2 transition-colors hover:border-qr-sun hover:text-qr-sun disabled:opacity-50"
      >
        {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {busy ? t("upload.uploading") : t("upload.addImages")}
      </button>
      <input ref={u.input} type="file" accept={ACCEPT} multiple className="hidden" onChange={onFile} data-testid="gallery-file-input" />
      <UploadError state={u.state} />
      <ImageGuide block={block} pageName={source.page ? source.page.name : ""} />
    </div>
  );
}
