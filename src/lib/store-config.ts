import { STORE_CONFIG } from "@/config/store.config";
import type { FlexibleStoreConfig } from "@/types/store";

const storeConfig = STORE_CONFIG as FlexibleStoreConfig;

export const storeWhatsapp = storeConfig.whatsapp || storeConfig.whatsappNumber || "";
export const storeTagline = storeConfig.tagline || storeConfig.shortDescription || "";
export const storeLogo = storeConfig.logo || storeConfig.logoUrl || "/logo.png";

export function whatsappLink(text?: string): string {
  const phone = storeWhatsapp.replace(/\D/g, "");
  return phone ? `https://wa.me/${phone}${text ? `?text=${encodeURIComponent(text)}` : ""}` : "#";
}