import { ACTIVE_STORE_SLUG } from "@/config/store.config";
import { supabase } from "@/integrations/supabase/client";

export async function uploadStoreAsset(file: File, kind: "products" | "banners"): Promise<string> {
  const safeName = file.name.normalize("NFKD").replace(/[^\w.-]+/g, "-");
  const STORE_SLUG = (import.meta.env["VITE_STORE_SLUG"] as string | undefined) || ACTIVE_STORE_SLUG;
  const path = `${STORE_SLUG}/${kind}/${crypto.randomUUID()}-${safeName}`;
  const { data, error } = await supabase.storage.from("store-assets").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
    contentType: file.type || undefined,
  });
  if (error) throw error;
  return supabase.storage.from("store-assets").getPublicUrl(data.path).data.publicUrl;
}