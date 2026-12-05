export type StoreThemeConfig = {
  primary?: string;
  secondary?: string;
  background?: string;
  surface?: string;
  foreground?: string;
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
};

export type StoreConfig = {
  storeSlug?: string;
  name?: string;
  tagline?: string;
  shortDescription?: string;
  whatsapp?: string;
  whatsappNumber?: string;
  whatsappDisplay?: string;
  instagramHandle?: string;
  instagramUrl?: string;
  instagram?: string;
  logo?: string;
  logoUrl?: string;
  theme?: StoreThemeConfig;
  physicalStore?: boolean | string | { address?: string; openingHours?: string };
  address?: string;
  openingHours?: string;
  hero?: {
    badge?: string;
    title?: string;
    subtitle?: string;
    primaryCta?: string;
    whatsappCta?: string;
  };
  supabaseUrl?: string;
  supabaseAnonKey?: string;
  niche?: string;
  splashScreen?: { enabled?: boolean };
};

const DEFAULT_STORE_CONFIG: StoreConfig = {
  storeSlug: "traje-comstore",
  name: "Traje.com | Moda Masculina",
  tagline: "Do básico ao sofisticado sem complicação",
  whatsapp: "5531988183867",
  whatsappDisplay: "(31) 98818-3867",
  instagramHandle: "@traje.comstore",
  instagramUrl: "https://instagram.com/traje.comstore",
  logo: "/logo.png",
  address: "Av. Belo Horizonte, nº 116 - Timóteo, MG",
  openingHours: "Seg a Sexta: 16:00 às 20:00",
  theme: { primary: "#B08D57", background: "#0B0B0D", foreground: "#F9FAFB" },
  hero: {},
  splashScreen: { enabled: true },
};

const injected = globalThis as typeof globalThis & {
  STORE_CONFIG?: StoreConfig;
  ACTIVE_STORE_SLUG?: string;
};

export const ACTIVE_STORE_SLUG =
  injected.ACTIVE_STORE_SLUG ||
  (import.meta.env["ACTIVE_STORE_SLUG"] as string | undefined) ||
  (import.meta.env["VITE_STORE_SLUG"] as string | undefined) ||
  (typeof process !== "undefined" ? process.env["ACTIVE_STORE_SLUG"] : undefined) ||
  injected.STORE_CONFIG?.storeSlug ||
  DEFAULT_STORE_CONFIG.storeSlug!;

export const STORE_CONFIG: StoreConfig = {
  ...DEFAULT_STORE_CONFIG,
  ...injected.STORE_CONFIG,
  storeSlug: ACTIVE_STORE_SLUG,
  theme: { ...DEFAULT_STORE_CONFIG.theme, ...injected.STORE_CONFIG?.theme },
  hero: { ...DEFAULT_STORE_CONFIG.hero, ...injected.STORE_CONFIG?.hero },
  supabaseUrl:
    injected.STORE_CONFIG?.supabaseUrl ||
    (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ||
    "",
  supabaseAnonKey:
    injected.STORE_CONFIG?.supabaseAnonKey ||
    (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ||
    (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ||
    "",
};

export const storeWhatsapp = STORE_CONFIG.whatsapp || STORE_CONFIG.whatsappNumber || "";
export const storeTagline = STORE_CONFIG.tagline || STORE_CONFIG.shortDescription || "";
export const storeLogo = STORE_CONFIG.logo || STORE_CONFIG.logoUrl || "/logo.png";

export const whatsappLink = (text?: string) => {
  const phone = storeWhatsapp.replace(/\D/g, "");
  return phone ? `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "#";
};
