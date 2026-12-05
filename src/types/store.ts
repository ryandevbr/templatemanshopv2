export type FlexibleStoreTheme = {
  primary?: string;
  primaryHover?: string;
  secondary?: string;
  background?: string;
  surface?: string;
  foreground?: string;
  mutedForeground?: string;
  primaryColor?: string;
  backgroundColor?: string;
  textColor?: string;
};

export type FlexibleStoreConfig = {
  slug?: string;
  storeSlug?: string;
  siteUrl?: string;
  name?: string;
  niche?: string;
  enableAiDemoPricing?: boolean;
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
  theme?: FlexibleStoreTheme;
  physicalStore?: boolean | string | {
    active?: boolean;
    title?: string;
    address?: string;
    cityState?: string;
    hours?: string;
    openingHours?: string;
    mapsQuery?: string;
    mapsUrl?: string;
  };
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
  defaultAnnouncement?: string;
  splashScreen?: { enabled?: boolean; subtitle?: string };
};

export type FlexibleStoreThemeConfig = FlexibleStoreTheme;