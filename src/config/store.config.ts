import type { FlexibleStoreConfig, FlexibleStoreTheme } from "@/types/store";

export type StoreNiche = string;
export type { FlexibleStoreConfig } from "@/types/store";
export type StoreThemeConfig = FlexibleStoreTheme;
export type StoreConfig = FlexibleStoreConfig;

const DEFAULT_STORE_CONFIG: FlexibleStoreConfig = {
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
  STORE_CONFIG?: FlexibleStoreConfig;
  storeConfig?: FlexibleStoreConfig;
  ACTIVE_STORE_SLUG?: string;
};

const injectedStoreConfig = injected.storeConfig || injected.STORE_CONFIG;

export const ACTIVE_STORE_SLUG =
  injected.ACTIVE_STORE_SLUG ||
  (import.meta.env["ACTIVE_STORE_SLUG"] as string | undefined) ||
  (import.meta.env["VITE_STORE_SLUG"] as string | undefined) ||
  (typeof process !== "undefined" ? process.env["ACTIVE_STORE_SLUG"] : undefined) ||
  injectedStoreConfig?.slug ||
  injectedStoreConfig?.storeSlug ||
  DEFAULT_STORE_CONFIG.storeSlug!;

export const storeConfig: FlexibleStoreConfig = {
  ...DEFAULT_STORE_CONFIG,
  ...injectedStoreConfig,
  storeSlug: ACTIVE_STORE_SLUG,
  theme: { ...DEFAULT_STORE_CONFIG.theme, ...injectedStoreConfig?.theme },
  hero: { ...DEFAULT_STORE_CONFIG.hero, ...injectedStoreConfig?.hero },
  supabaseUrl:
    injectedStoreConfig?.supabaseUrl ||
    (import.meta.env["VITE_SUPABASE_URL"] as string | undefined) ||
    "",
  supabaseAnonKey:
    injectedStoreConfig?.supabaseAnonKey ||
    (import.meta.env["VITE_SUPABASE_ANON_KEY"] as string | undefined) ||
    (import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"] as string | undefined) ||
    "",
};

export const STORE_CONFIG: FlexibleStoreConfig = storeConfig;

export const storeWhatsapp = STORE_CONFIG.whatsapp || STORE_CONFIG.whatsappNumber || "";
export const storeTagline = STORE_CONFIG.tagline || STORE_CONFIG.shortDescription || "";
export const storeLogo = STORE_CONFIG.logo || STORE_CONFIG.logoUrl || "/logo.png";

export const whatsappLink = (text?: string) => {
  const phone = storeWhatsapp.replace(/\D/g, "");
  return phone ? `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "#";
};
