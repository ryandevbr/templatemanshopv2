import { useCallback, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { Image as ImageIcon, LogOut, Package, Pencil, Trash2, Upload } from "lucide-react";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";
import type { FlexibleStoreConfig } from "@/types/store";
import { CATEGORIES, type Product } from "@/lib/products";
import { uploadStoreAsset } from "@/integrations/supabase/store-assets";
import { formatBRL, parseBRL } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

const storeConfig = STORE_CONFIG as FlexibleStoreConfig;
const STORE_SLUG = (import.meta.env["VITE_STORE_SLUG"] as string | undefined) || ACTIVE_STORE_SLUG;

type HeroBanner = { id: string; image_url: string; active: boolean; position: number };
type ProductForm = {
  id?: string;
  name: string;
  category: string;
  price: string;
  salePrice: string;
  sizes: string;
  description: string;
  material: string;
  imageUrl: string;
  images: string;
  isOnSale: boolean;
  featured: boolean;
  soldOut: boolean;
};

const EMPTY_FORM: ProductForm = {
  name: "",
  category: "polo",
  price: "",
  salePrice: "",
  sizes: "P, M, G, GG",
  description: "",
  material: "",
  imageUrl: "",
  images: "",
  isOnSale: false,
  featured: false,
  soldOut: false,
};

const parseList = (value: string) => value.split(/[,;|]/).map((part) => part.trim()).filter(Boolean);
const errorMessage = (error: unknown) => error instanceof Error ? error.message : "Tente novamente.";

function configError(): string | null {
  const url = storeConfig.supabaseUrl || import.meta.env["VITE_SUPABASE_URL"];
  const key = storeConfig.supabaseAnonKey || import.meta.env["VITE_SUPABASE_ANON_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  return url && key ? null : "Configure VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY para acessar o painel.";
}

export default function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [ready, setReady] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    const initialize = async () => {
      const missingConfig = configError();
      if (missingConfig) {
        if (active) {
          setSetupError(missingConfig);
          setReady(true);
        }
        return;
      }

      try {
        const auth = supabase.auth;
        const { data, error } = await auth.getSession();
        if (error) throw error;
        const listener = auth.onAuthStateChange((_event, nextSession) => {
          if (active) setSession(nextSession);
        });
        unsubscribe = () => listener.data.subscription.unsubscribe();
        if (active) {
          setSession(data.session);
          setReady(true);
        }
      } catch (error) {
        if (active) {
          const message = `Não foi possível iniciar a sessão: ${errorMessage(error)}`;
          setSetupError(message);
          setReady(true);
          toast.error(message);
        }
      }
    };

    void initialize();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  if (!ready) return <div className="p-10 text-center text-muted-foreground">Carregando painel…</div>;
  if (setupError) return <PanelMessage message={setupError} />;
  if (!session) return <Login />;
  return <Dashboard email={session.user.email ?? ""} />;
}

function PanelMessage({ message }: { message: string }) {
  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <section className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 text-center shadow-soft">
        <h1 className="font-display text-2xl">Painel indisponível</h1>
        <p className="mt-3 text-sm text-muted-foreground">{message}</p>
        <Button className="mt-6 rounded-full" variant="outline" onClick={() => window.location.reload()}>Tentar novamente</Button>
      </section>
    </main>
  );
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const missingConfig = configError();
    if (missingConfig) {
      toast.error(missingConfig);
      return;
    }

    setBusy(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Acesso autorizado.");
    } catch (error) {
      toast.error(`Não foi possível entrar: ${errorMessage(error)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <main className="grid min-h-screen place-items-center px-4 py-12">
      <section className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-soft">
        <p className="text-center text-sm text-muted-foreground">Painel da Loja</p>
        <h1 className="mt-2 text-center font-display text-3xl">{storeConfig.name || "Loja"}</h1>
        <form onSubmit={submit} className="mt-8 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="admin-email">E-mail</Label>
            <Input id="admin-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="admin-password">Senha</Label>
            <Input id="admin-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} />
          </div>
          <Button type="submit" disabled={busy} className="w-full rounded-full bg-primary text-primary-foreground">
            {busy ? "Autenticando…" : "Acessar Painel"}
          </Button>
        </form>
        <Link to="/" className="mt-6 block text-center text-sm text-muted-foreground transition-colors hover:text-foreground">← Voltar para a vitrine</Link>
      </section>
    </main>
  );
}

function Dashboard({ email }: { email: string }) {
  const queryClient = useQueryClient();
  const bannerInputRef = useRef<HTMLInputElement>(null);
  const productImageInputRef = useRef<HTMLInputElement>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [banner, setBanner] = useState<HeroBanner | null>(null);
  const [form, setForm] = useState<ProductForm>(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);
  const [uploadingProductImage, setUploadingProductImage] = useState(false);

  const loadData = useCallback(async () => {
    try {
      const [productsResult, bannersResult] = await Promise.all([
        supabase.from("products").select("*").eq("store_slug", STORE_SLUG).order("created_at", { ascending: false }),
        supabase.from("hero_banners").select("*").eq("store_slug", STORE_SLUG).order("position", { ascending: true }),
      ]);
      if (productsResult.error) throw productsResult.error;
      if (bannersResult.error) throw bannersResult.error;

      setProducts((productsResult.data ?? []).map((product) => ({
        ...product,
        price: Number(product.price),
        sale_price: product.sale_price == null ? null : Number(product.sale_price),
      })) as Product[]);
      setBanner((bannersResult.data ?? []).find((item) => item.active) ?? null);
    } catch (error) {
      toast.error(`Não foi possível carregar o catálogo: ${errorMessage(error)}`);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const invalidateCatalog = async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: ["products", STORE_SLUG] }),
      queryClient.invalidateQueries({ queryKey: ["store_settings", STORE_SLUG] }),
    ]);
  };

  const saveProduct = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSaving(true);
    try {
      const row = {
        store_slug: STORE_SLUG,
        name: form.name.trim(),
        category: form.category,
        price: parseBRL(form.price),
        sale_price: form.isOnSale && form.salePrice.trim() ? parseBRL(form.salePrice) : null,
        is_on_sale: form.isOnSale,
        sold_out: form.soldOut,
        sizes: parseList(form.sizes),
        description: form.description.trim(),
        material: form.material.trim(),
        image_url: form.imageUrl.trim(),
        images: parseList(form.images),
        featured: form.featured,
        active: true,
        badge: null,
      };
      const result = form.id
        ? await supabase.from("products").update(row).eq("id", form.id).eq("store_slug", STORE_SLUG)
        : await supabase.from("products").insert(row);
      if (result.error) throw result.error;

      toast.success(form.id ? "Produto atualizado." : "Produto cadastrado.");
      setForm(EMPTY_FORM);
      await loadData();
      await invalidateCatalog();
    } catch (error) {
      toast.error(`Não foi possível salvar o produto: ${errorMessage(error)}`);
    } finally {
      setSaving(false);
    }
  };

  const editProduct = (product: Product) => {
    setForm({
      id: product.id,
      name: product.name,
      category: product.category,
      price: String(product.price).replace(".", ","),
      salePrice: product.sale_price == null ? "" : String(product.sale_price).replace(".", ","),
      sizes: product.sizes.join(", "),
      description: product.description,
      material: product.material,
      imageUrl: product.image_url,
      images: product.images.join(", "),
      isOnSale: product.is_on_sale ?? false,
      featured: product.featured,
      soldOut: product.sold_out ?? false,
    });
    document.getElementById("product-form")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const deleteProduct = async (product: Product) => {
    if (!window.confirm(`Excluir “${product.name}”?`)) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", product.id).eq("store_slug", STORE_SLUG);
      if (error) throw error;
      toast.success("Produto excluído.");
      await loadData();
      await invalidateCatalog();
    } catch (error) {
      toast.error(`Não foi possível excluir o produto: ${errorMessage(error)}`);
    }
  };

  const changeHeroBanner = async (file?: File) => {
    if (!file) return;
    setUploadingBanner(true);
    try {
      const imageUrl = await uploadStoreAsset(file, "banners");
      if (banner) {
        const { error } = await supabase.from("hero_banners").update({ image_url: imageUrl, active: true })
          .eq("id", banner.id).eq("store_slug", STORE_SLUG);
        if (error) throw error;
      } else {
        const { error } = await supabase.from("hero_banners").insert({
          store_slug: STORE_SLUG,
          image_url: imageUrl,
          active: true,
          position: 0,
        });
        if (error) throw error;
      }
      toast.success("Banner principal atualizado.");
      await loadData();
      await invalidateCatalog();
    } catch (error) {
      toast.error(`Não foi possível atualizar o banner: ${errorMessage(error)}`);
    } finally {
      setUploadingBanner(false);
      if (bannerInputRef.current) bannerInputRef.current.value = "";
    }
  };

  const uploadProductImage = async (file?: File) => {
    if (!file) return;
    setUploadingProductImage(true);
    try {
      const imageUrl = await uploadStoreAsset(file, "products");
      setForm((current) => ({ ...current, imageUrl }));
      toast.success("Foto do produto enviada.");
    } catch (error) {
      toast.error(`Não foi possível enviar a foto: ${errorMessage(error)}`);
    } finally {
      setUploadingProductImage(false);
      if (productImageInputRef.current) productImageInputRef.current.value = "";
    }
  };

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      toast.success("Sessão encerrada.");
    } catch (error) {
      toast.error(`Não foi possível sair: ${errorMessage(error)}`);
    }
  };

  const setField = <Key extends keyof ProductForm>(key: Key, value: ProductForm[Key]) => {
    setForm((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div className="flex items-center gap-3 text-sm">
            <Link to="/" className="text-muted-foreground transition-colors hover:text-foreground">← Ver site</Link>
            <span aria-hidden="true" className="text-border">|</span>
            <h1 className="font-medium">Admin — {storeConfig.name || "Loja"}</h1>
          </div>
          <div className="flex items-center gap-3">
            <span className="hidden text-xs text-muted-foreground sm:inline">{email}</span>
            <Button variant="outline" className="rounded-full" onClick={() => void signOut()}>
              <LogOut className="size-4" /> Sair
            </Button>
          </div>
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-5xl space-y-8 px-4 pb-16">
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div className="flex gap-3">
              <ImageIcon className="mt-1 size-5 text-primary" />
              <div>
                <h2 className="text-lg font-semibold">Banner Principal (Hero)</h2>
                <p className="mt-1 text-sm text-muted-foreground">Proporção recomendada: 1600x900px.</p>
              </div>
            </div>
            <input ref={bannerInputRef} type="file" accept="image/*" className="sr-only" onChange={(event) => void changeHeroBanner(event.target.files?.[0])} />
            <Button className="rounded-full bg-primary text-primary-foreground" disabled={uploadingBanner} onClick={() => bannerInputRef.current?.click()}>
              <Upload className="size-4" /> {uploadingBanner ? "Enviando…" : "Trocar Banner"}
            </Button>
          </div>
          {banner?.image_url && <img src={banner.image_url} alt="Banner principal da loja" className="mt-6 aspect-video w-full rounded-xl border border-border object-cover" />}
        </section>

        <section id="product-form" className="scroll-mt-6 rounded-2xl border border-border bg-card p-6">
          <div className="mb-6 flex items-center gap-3">
            <Package className="size-5 text-primary" />
            <h2 className="text-lg font-semibold">{form.id ? "Editar Produto" : "Novo Produto"}</h2>
          </div>
          <form onSubmit={saveProduct} className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="product-name">Nome do Produto *</Label>
              <Input id="product-name" required value={form.name} onChange={(event) => setField("name", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-category">Categoria</Label>
              <select id="product-category" className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm" value={form.category} onChange={(event) => setField("category", event.target.value)}>
                {CATEGORIES.filter((category) => category.id !== "todos").map((category) => <option key={category.id} value={category.id}>{category.id}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-price">Preço (R$) *</Label>
              <Input id="product-price" required inputMode="decimal" placeholder="89,90" value={form.price} onChange={(event) => setField("price", event.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="product-sizes">Tamanhos / Variações</Label>
              <Input id="product-sizes" placeholder="P, M, G, GG" value={form.sizes} onChange={(event) => setField("sizes", event.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="product-description">Descrição / Material</Label>
              <Textarea id="product-description" rows={4} value={form.description} onChange={(event) => setField("description", event.target.value)} />
              <Input aria-label="Material" placeholder="Material (ex.: algodão)" value={form.material} onChange={(event) => setField("material", event.target.value)} />
            </div>
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="product-image-url">Foto do Produto</Label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <Input id="product-image-url" type="url" placeholder="Cole a URL da imagem" value={form.imageUrl} onChange={(event) => setField("imageUrl", event.target.value)} />
                <input ref={productImageInputRef} type="file" accept="image/*" className="sr-only" onChange={(event) => void uploadProductImage(event.target.files?.[0])} />
                <Button type="button" variant="outline" className="rounded-full" disabled={uploadingProductImage} onClick={() => productImageInputRef.current?.click()}>
                  <Upload className="size-4" /> {uploadingProductImage ? "Enviando…" : "Enviar foto"}
                </Button>
              </div>
              {form.imageUrl && <img src={form.imageUrl} alt="Prévia do produto" className="mt-2 size-20 rounded-lg border border-border object-cover" />}
            </div>
            <div className="space-y-4 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.isOnSale} onCheckedChange={(checked) => setField("isOnSale", checked === true)} />Em promoção</label>
              {form.isOnSale && (
                <div className="max-w-xs space-y-2">
                  <Label htmlFor="product-sale-price">Preço promo (R$)</Label>
                  <Input id="product-sale-price" inputMode="decimal" placeholder="69,90" value={form.salePrice} onChange={(event) => setField("salePrice", event.target.value)} />
                </div>
              )}
              <div className="flex flex-wrap gap-x-6 gap-y-3">
                <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.featured} onCheckedChange={(checked) => setField("featured", checked === true)} />Destaque</label>
                <label className="flex items-center gap-2 text-sm"><Checkbox checked={form.soldOut} onCheckedChange={(checked) => setField("soldOut", checked === true)} />Indisponível / Esgotado</label>
              </div>
            </div>
            <div className="flex flex-wrap gap-3 sm:col-span-2">
              <Button type="submit" className="rounded-full bg-primary text-primary-foreground" disabled={saving}>
                {saving ? "Salvando…" : form.id ? "Salvar Alterações" : "Cadastrar Produto"}
              </Button>
              {form.id && <Button type="button" variant="outline" className="rounded-full" onClick={() => setForm(EMPTY_FORM)}>Cancelar</Button>}
            </div>
          </form>
        </section>

        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold">Produtos Cadastrados ({products.length})</h2>
          {products.length === 0 ? (
            <p className="mt-5 text-sm text-muted-foreground">Nenhum produto cadastrado ainda.</p>
          ) : (
            <ul className="mt-5 divide-y divide-border">
              {products.map((product) => (
                <li key={product.id} className="flex flex-wrap items-center gap-3 py-4 first:pt-0 last:pb-0">
                  {product.image_url ? <img src={product.image_url} alt="" className="size-12 rounded-lg object-cover" /> : <div className="grid size-12 place-items-center rounded-lg bg-muted text-muted-foreground"><Package className="size-5" /></div>}
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{product.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">
                      {formatBRL(product.is_on_sale && product.sale_price != null ? product.sale_price : product.price)}
                      <span className="mx-2">·</span>{product.category}
                      {product.sold_out && <span className="ml-2 text-destructive">Esgotado</span>}
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" size="icon" className="rounded-full" aria-label={`Editar ${product.name}`} onClick={() => editProduct(product)}><Pencil className="size-4" /></Button>
                    <Button type="button" variant="outline" size="icon" className="rounded-full text-destructive hover:text-destructive" aria-label={`Excluir ${product.name}`} onClick={() => void deleteProduct(product)}><Trash2 className="size-4" /></Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}