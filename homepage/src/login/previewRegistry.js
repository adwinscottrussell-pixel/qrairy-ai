import BrewPreview from "@/login/previews/BrewPreview";
import BellaPreview from "@/login/previews/BellaPreview";
import GlowPreview from "@/login/previews/GlowPreview";
import MaisonPreview from "@/login/previews/MaisonPreview";
import CrustPreview from "@/login/previews/CrustPreview";
import FormLabPreview from "@/login/previews/FormLabPreview";
import NovaPreview from "@/login/previews/NovaPreview";
import GentsPreview from "@/login/previews/GentsPreview";
import FloristPreview from "@/login/previews/FloristPreview";
import DentistPreview from "@/login/previews/DentistPreview";
import EstatePreview from "@/login/previews/EstatePreview";
import PrestigePreview from "@/login/previews/PrestigePreview";

export const PREVIEWS = [
    { id: "brew", name: "The Daily Brew", Component: BrewPreview, height: 616 },
    { id: "bella", name: "Bella Notte", Component: BellaPreview, height: 648 },
    { id: "glow", name: "Studio Glow", Component: GlowPreview, height: 604 },
    { id: "maison", name: "Maison Edit", Component: MaisonPreview, height: 640 },
    { id: "crust", name: "Golden Crust", Component: CrustPreview, height: 616 },
    { id: "formlab", name: "Form Lab", Component: FormLabPreview, height: 632 },
    { id: "nova", name: "Nova", Component: NovaPreview, height: 648 },
    { id: "gents", name: "The Gentlemen's Club", Component: GentsPreview, height: 604 },
    { id: "florist", name: "Fern & Flora", Component: FloristPreview, height: 616 },
    { id: "dentist", name: "Pearl Dental Studio", Component: DentistPreview, height: 620 },
    { id: "estate", name: "Haven & Co", Component: EstatePreview, height: 648 },
    { id: "prestige", name: "Prestige Motors", Component: PrestigePreview, height: 616 },
];

export const PREVIEW_MAP = Object.fromEntries(PREVIEWS.map((p) => [p.id, p]));

export const COLUMNS = [
    ["brew", "maison", "gents", "dentist"],
    ["formlab", "nova", "bella", "estate"],
    ["glow", "crust", "florist", "prestige"],
].map((col) => col.map((id) => PREVIEW_MAP[id]));

export const MOBILE_IDS = ["brew", "bella", "formlab", "maison"].map((id) => PREVIEW_MAP[id]);
