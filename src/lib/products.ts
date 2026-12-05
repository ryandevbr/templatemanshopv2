import { queryOptions } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_STORE_SLUG } from "@/config/store.config";

export type Product = {
  id: string;
  name: string;
  description: string;
  price: number;
  sale_price?: number | null;
  is_on_sale?: boolean;
  sold_out?: boolean;
  category: string;
  sizes: string[];
  material: string;
  image_url: string;
  images: string[];
  badge: string | null;
  featured: boolean;
  active: boolean;
};

export type Coupon = { code: string; percent: number };
export type StoreSettings = {
  announcement: string | null;
  hero_title: string | null;
  hero_subtitle: string | null;
  banner_url: string | null;
  hero_banner_url: string | null;
  coupons: Coupon[];
};

export const CATEGORIES = [
  { id: "todos", label: "Todos" },
  { id: "polo", label: "Camisas Gola Polo", note: "a partir de R$ 65,00" },
  { id: "alfaiataria", label: "Alfaiataria & Blazers" },
  { id: "basicas", label: "Camisetas Básicas" },
  { id: "sociais", label: "Camisas Sociais & Xadrez" },
  { id: "calcas", label: "Calças & Bermudas" },
] as const;

const LETTERS = ["P", "M", "G", "GG"];
const NUMBERS = ["38", "40", "42", "44", "46"];

export const DEMO_PRODUCTS: Product[] = [
  { id: "demo-1", name: "Polo Piquet Marinho", description: "Polo de corte slim em piquet encorpado, gola estruturada e acabamento premium.", price: 65, category: "polo", sizes: LETTERS, material: "100% algodão piquet", image_url: "/products/polo.jpg", images: ["/products/polo.jpg"], badge: "Mais Vendido", featured: true, active: true },
  { id: "demo-2", name: "Polo Premium Preta", description: "A polo coringa: vai do trabalho ao happy hour sem esforço.", price: 79.9, category: "polo", sizes: LETTERS, material: "Algodão com elastano", image_url: "/products/polo.jpg", images: ["/products/polo.jpg"], badge: "Novo", featured: false, active: true },
  { id: "demo-3", name: "Blazer Linho Areia", description: "Blazer desestruturado em linho, perfeito para esporte fino e eventos diurnos.", price: 389.9, category: "alfaiataria", sizes: NUMBERS, material: "Linho com viscose", image_url: "/products/blazer.jpg", images: ["/products/blazer.jpg"], badge: "Novo", featured: true, active: true },
  { id: "demo-4", name: "Blazer Slim Grafite", description: "Alfaiataria moderna com ombro natural e caimento impecável.", price: 429.9, category: "alfaiataria", sizes: NUMBERS, material: "Lã fria", image_url: "/products/blazer.jpg", images: ["/products/blazer.jpg"], badge: null, featured: false, active: true },
  { id: "demo-5", name: "Camiseta Básica Premium", description: "Malha peruana macia, gola reforçada e modelagem que não deforma.", price: 59.9, category: "basicas", sizes: LETTERS, material: "Algodão pima", image_url: "/products/basicos.jpg", images: ["/products/basicos.jpg"], badge: "Mais Vendido", featured: true, active: true },
  { id: "demo-6", name: "Camisa Xadrez Flanela", description: "Xadrez marinho e vinho em flanela leve, ótima aberta ou fechada.", price: 149.9, category: "sociais", sizes: LETTERS, material: "Flanela de algodão", image_url: "/products/xadrez.jpg", images: ["/products/xadrez.jpg"], badge: null, featured: false, active: true },
  { id: "demo-7", name: "Calça Alfaiataria Chumbo", description: "Calça de alfaiataria com cós ajustável e barra italiana.", price: 219.9, category: "calcas", sizes: NUMBERS, material: "Poliviscose", image_url: "/products/calcas.jpg", images: ["/products/calcas.jpg"], badge: "Novo", featured: true, active: true },
  { id: "demo-8", name: "Bermuda Chino Cáqui", description: "Bermuda chino de sarja com elastano para o dia a dia.", price: 119.9, category: "calcas", sizes: NUMBERS, material: "Sarja com elastano", image_url: "/products/calcas.jpg", images: ["/products/calcas.jpg"], badge: null, featured: false, active: true },
];

const DEMO_SETTINGS: StoreSettings = { announcement: null, hero_title: null, hero_subtitle: null, banner_url: null, hero_banner_url: null, coupons: [] };

function toProduct(r: Record<string, unknown>): Product {
  const images = Array.isArray(r["images"])
    ? (r["images"] as unknown[]).filter((image): image is string => typeof image === "string" && image.length > 0)
    : [];
  const image = r["image_url"] || r["image"] || images[0] || "";
  return {
    id: String(r["id"]),
    name: String(r["name"] ?? ""),
    description: String(r["description"] ?? ""),
    price: Number(r["price"] ?? 0),
    sale_price: r["sale_price"] == null ? null : Number(r["sale_price"]),
    is_on_sale: Boolean(r["is_on_sale"]),
    sold_out: Boolean(r["sold_out"]),
    category: String(r["category"] ?? ""),
    sizes: (r["sizes"] as string[] | null) ?? [],
    material: String(r["material"] ?? ""),
    image_url: String(image),
    images,
    badge: (r["badge"] as string | null) ?? null,
    featured: Boolean(r["featured"]),
    active: Boolean(r["active"]),
  };
}

export async function fetchProducts(): Promise<Product[]> {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("store_slug", ACTIVE_STORE_SLUG)
      .eq("active", true)
      .order("created_at", { ascending: false });
    if (error || !data || data.length === 0) return DEMO_PRODUCTS;
    return data.map((r) => toProduct(r as Record<string, unknown>));
  } catch {
    return DEMO_PRODUCTS;
  }
}

export async function fetchSettings(): Promise<StoreSettings> {
  try {
    const [{ data }, { data: banner }] = await Promise.all([
      supabase.from("store_settings").select("*").eq("store_slug", ACTIVE_STORE_SLUG).maybeSingle(),
      supabase.from("hero_banners").select("*").eq("store_slug", ACTIVE_STORE_SLUG).eq("active", true)
        .order("position", { ascending: true }).limit(1).maybeSingle(),
    ]);
    return {
      announcement: data?.announcement ?? null,
      hero_title: data?.hero_title ?? null,
      hero_subtitle: data?.hero_subtitle ?? null,
      banner_url: data?.banner_url ?? null,
      hero_banner_url: banner?.image_url ?? null,
      coupons: Array.isArray(data?.coupons) ? (data.coupons as unknown as Coupon[]) : [],
    };
  } catch {
    return DEMO_SETTINGS;
  }
}

export const productsQuery = queryOptions({ queryKey: ["products", ACTIVE_STORE_SLUG], queryFn: fetchProducts });
export const settingsQuery = queryOptions({ queryKey: ["store_settings", ACTIVE_STORE_SLUG], queryFn: fetchSettings });

export const productImages = (p: Product) => {
  const list = [p.image_url, ...p.images].filter(Boolean);
  return Array.from(new Set(list));
};
