import { motion } from "framer-motion";
import { usePage } from "../context/PageContext";
import { EASE } from "../lib/utils";
import HeroBlock from "./blocks/HeroBlock";
import ShortsBlock from "./blocks/ShortsBlock";
import LinksGridBlock from "./blocks/LinksGridBlock";
import VideosBlock from "./blocks/VideosBlock";
import EventsBlock from "./blocks/EventsBlock";
import MusicBlock from "./blocks/MusicBlock";
import LinksListBlock from "./blocks/LinksListBlock";
import GalleryBlock from "./blocks/GalleryBlock";
import NewsletterBlock from "./blocks/NewsletterBlock";
import QraivyPlaceholderBlock from "./blocks/QraivyPlaceholderBlock";
import { PLACEHOLDER_TYPE } from "../lib/qraivyAdapter";
import {
  WalletBlock, LoyaltyBlock, DealsBlock, BookingBlock, ContactBlock, HoursBlock, ConciergeBlock,
} from "./blocks/EngagementBlocks";

const COMPONENTS = {
  hero: HeroBlock,
  shorts: ShortsBlock,
  linksGrid: LinksGridBlock,
  videos: VideosBlock,
  events: EventsBlock,
  music: MusicBlock,
  linksList: LinksListBlock,
  gallery: GalleryBlock,
  newsletter: NewsletterBlock,
  wallet: WalletBlock,
  loyalty: LoyaltyBlock,
  deals: DealsBlock,
  booking: BookingBlock,
  contact: ContactBlock,
  hours: HoursBlock,
  concierge: ConciergeBlock,
  [PLACEHOLDER_TYPE]: QraivyPlaceholderBlock,
};

function Reveal({ children, i }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 26 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.7, ease: EASE, delay: Math.min(i * 0.02, 0.12) }}
    >
      {children}
    </motion.div>
  );
}

export default function PageRenderer() {
  const { blocks, t } = usePage();
  const visible = blocks.filter((b) => b.visible !== false);

  return (
    <div className="w-full max-w-[560px] mx-auto relative">
      {visible.map((b, i) => {
        const C = COMPONENTS[b.type];
        if (!C) return null;
        return (
          <div
            key={b.id}
            id={b.id}
            data-block-id={b.id}
            data-block-type={b.type}
            data-testid={`block-${b.type}`}
            className="scroll-mt-4"
          >
            {b.type === "hero" ? (
              <C block={b} index={i} />
            ) : (
              <Reveal i={i}>
                <C block={b} index={i} />
              </Reveal>
            )}
          </div>
        );
      })}
      {visible.length === 0 ? (
        <div className="py-24 text-center text-sm text-qr-dim px-6">{t("studio.emptyPage")}</div>
      ) : null}
    </div>
  );
}
