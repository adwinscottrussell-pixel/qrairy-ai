import { usePage } from "../../context/PageContext";
import { BLOCK_MAP } from "../../data/blocksRegistry";
import { cn, tx } from "../../lib/utils";
import { PLACEHOLDER_TYPE } from "../../lib/qraivyAdapter";
import { GripVertical, Eye, EyeOff, Plus, Info } from "lucide-react";
import { DndContext, closestCenter, PointerSensor, useSensor, useSensors } from "@dnd-kit/core";
import { SortableContext, verticalListSortingStrategy, useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

function SortableItem({ block, i, onEdit }) {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({ id: block.id });
  const { moveBlock, toggleVisible, t, lang } = usePage();
  const meta = BLOCK_MAP[block.type];
  const Icon = meta?.icon || (block.type === PLACEHOLDER_TYPE ? Info : null);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      data-testid={`block-list-item-${block.id}`}
      className={cn(
        "group flex items-center gap-2.5 rounded-2xl border p-2.5 transition-colors",
        block.visible === false ? "border-line bg-qr-bg/40 opacity-55" : "border-line bg-qr-surface hover:border-qr-dim"
      )}
    >
      <button
        {...attributes}
        {...listeners}
        data-testid={`block-drag-${block.id}`}
        aria-label="Drag to reorder"
        className="w-8 h-10 shrink-0 flex items-center justify-center text-qr-dim/60 cursor-grab active:cursor-grabbing hover:text-qr-sun transition-colors"
      >
        <GripVertical className="w-4 h-4" />
      </button>
      <button
        onClick={() => onEdit(block.id)}
        data-testid={`block-edit-${block.id}`}
        className="flex items-center gap-3 min-w-0 flex-1 text-left"
      >
        <span className="w-9 h-9 rounded-xl bg-qr-surface2 border border-line flex items-center justify-center text-qr-sun shrink-0">
          {Icon ? <Icon className="w-4 h-4" /> : null}
        </span>
        <span className="min-w-0">
          <span className="block text-[13.5px] font-semibold leading-tight truncate">
            {meta ? tx(meta.name, lang) : block.type === PLACEHOLDER_TYPE ? tx(block.content?.label, lang) : block.type}
          </span>
          <span className="mt-0.5 block font-mono text-[9.5px] uppercase tracking-[0.16em] text-qr-dim">
            {String(i).padStart(2, "0")} · {t(`variant.${block.variant}`)}
            {block.visible === false ? ` · ${t("common.hidden")}` : ""}
          </span>
        </span>
      </button>
      <button
        onClick={() => toggleVisible(block.id)}
        data-testid={`block-visibility-${block.id}`}
        aria-label={block.visible === false ? "Show block" : "Hide block"}
        className="w-8 h-8 rounded-lg flex items-center justify-center text-qr-dim hover:text-qr-sun transition-colors"
      >
        {block.visible === false ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
      </button>
    </div>
  );
}

export default function BlockList({ onEdit, onAdd }) {
  const { blocks, moveBlock, t, source } = usePage();
  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  return (
    <div className="flex flex-col gap-3" data-testid="block-list">
      <div>
        <div className="font-display text-xl font-semibold">{t("studio.blocks")}</div>
        <div className="mt-1 text-[11.5px] text-qr-dim">{t("studio.blocksHint")}</div>
      </div>
      {blocks.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line p-6 text-center text-[12.5px] text-qr-dim">
          {t("studio.emptyPage")}
        </div>
      ) : (
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragEnd={(e) => {
            if (e.over && e.active.id !== e.over.id) moveBlock(e.active.id, e.over.id);
          }}
        >
          <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
            <div className="flex flex-col gap-2">
              {blocks.map((b, i) => (
                <SortableItem key={b.id} block={b} i={i} onEdit={onEdit} />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      )}
      {source.mode !== "demo" && !(source.meta && source.meta.native) ? (
        <div className="mt-1 rounded-2xl border border-dashed border-line p-3.5 text-center text-[11.5px] text-qr-dim" data-testid="qraivy-no-add">
          {t("qraivy.noAdd")}
        </div>
      ) : (
      <button
        onClick={onAdd}
        data-testid="studio-add-block"
        className="mt-1 inline-flex items-center justify-center gap-2 rounded-2xl bg-qr-sun text-black py-3.5 text-[13.5px] font-semibold transition-transform duration-300 hover:scale-[1.01] active:scale-[0.99]"
      >
        <Plus className="w-4 h-4" /> {t("studio.addBlock")}
      </button>
      )}
    </div>
  );
}
