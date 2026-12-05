import { useCallback, useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import type { Session } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";
import type { FlexibleStoreConfig } from "@/types/store";
import { storeLogo } from "@/lib/store-config";
import { CATEGORIES, type Product } from "@/lib/products";
import { uploadStoreAsset } from "@/integrations/supabase/store-assets";
import { formatBRL, parseBRL } from "@/lib/currency";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

type Form = Omit<Product, "id" | "price" | "sale_price" | "is_on_sale" | "sold_out" | "sizes" | "images"> & {
  id?: string;
  price: string;
  sale_price: string;
  is_on_sale: boolean;
  sold_out: boolean;
  sizes: string;
  images: string;
};
type HeroBanner = { id: string; image_url: string; active: boolean; position: number };
const EMPTY: Form = { name: "", description: "", price: "", sale_price: "", is_on_sale: false, sold_out: false, category: "polo", sizes: "P, M, G, GG", material: "", image_url: "", images: "", badge: null, featured: false, active: true };
const list = (s: string) => s.split(/[,;|]/).map((x) => x.trim()).filter(Boolean);
const storeConfig = STORE_CONFIG as FlexibleStoreConfig;
const STORE_SLUG = (import.meta.env["VITE_STORE_SLUG"] as string | undefined) || ACTIVE_STORE_SLUG;

function supabaseConfigIssue(): string | null {
  const url = storeConfig.supabaseUrl || import.meta.env["VITE_SUPABASE_URL"];
  const key = storeConfig.supabaseAnonKey || import.meta.env["VITE_SUPABASE_ANON_KEY"] || import.meta.env["VITE_SUPABASE_PUBLISHABLE_KEY"];
  return url && key ? null : "O painel precisa de VITE_SUPABASE_URL e VITE_SUPABASE_ANON_KEY configurados no ambiente.";
}

function errorText(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function toRow(f: Form) {
  return {
    store_slug: STORE_SLUG,
    name: f.name.trim(), description: f.description, price: parseBRL(f.price),
    sale_price: f.sale_price.trim() ? parseBRL(f.sale_price) : null,
    is_on_sale: f.is_on_sale, sold_out: f.sold_out, category: f.category,
    sizes: list(f.sizes), material: f.material, image_url: f.image_url.trim(), images: list(f.images),
    badge: f.badge || null, featured: f.featured, active: f.active,
  };
}

async function safeSignOut() {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    toast.error(`Não foi possível encerrar a sessão: ${errorText(error, "tente novamente")}`);
  }
}

export default function AdminPanel() {
  const [session, setSession] = useState<Session | null>(null);
  const [isAdmin, setIsAdmin] = useState<boolean | null>(null);
  const [accessError, setAccessError] = useState<string | null>(null);
  const [ready, setReady] = useState(false);
  const [setupError, setSetupError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe = () => {};

    const initializeAuth = async () => {
      const configIssue = supabaseConfigIssue();
      if (configIssue) {
        if (active) {
          setSetupError(configIssue);
          setReady(true);
        }
        return;
      }

      try {
        const auth = supabase.auth;
        const { data, error } = await auth.getSession();
        if (error) throw error;
        const listener = auth.onAuthStateChange((_event, nextSession) => {
          if (active) {
            setSession(nextSession);
            setSetupError(null);
          }
        });
        unsubscribe = () => listener.data.subscription.unsubscribe();
        if (active) {
          setSession(data.session);
          setReady(true);
        }
      } catch (error) {
        if (active) {
          const message = errorText(error, "Não foi possível iniciar a autenticação Supabase.");
          setSetupError(message);
          setReady(true);
          toast.error(`Falha ao carregar o painel: ${message}`);
        }
      }
    };

    void initializeAuth();
    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!session) {
      setIsAdmin(null);
      setAccessError(null);
      return () => { active = false; };
    }

    setIsAdmin(null);
    setAccessError(null);
    const checkAdminRole = async () => {
      try {
        const { data, error } = await supabase.from("user_roles").select("role")
          .eq("user_id", session.user.id).eq("role", "admin").maybeSingle();
        if (error) throw error;
        if (active) setIsAdmin(!!data);
      } catch (error) {
        if (active) {
          const message = "Não foi possível verificar as permissões desta conta. Confira a tabela user_roles e as políticas RLS.";
          setAccessError(message);
          setIsAdmin(false);
          toast.error(message);
          console.error("[admin] role check failed", error);
        }
      }
    };
    void checkAdminRole();
    return () => { active = false; };
  }, [session]);

  if (!ready) return <div className="p-10 text-center text-muted-foreground">Carregando…</div>;
  if (setupError) return <AdminError message={setupError} />;
  if (!session) return <Login />;
  if (isAdmin === null) return <div className="p-10 text-center text-muted-foreground">Verificando acesso…</div>;
  if (accessError) return <AdminError message={accessError} />;
  if (!isAdmin) return (
    <div className="mx-auto max-w-md px-6 py-24 text-center">
      <h1 className="font-display text-3xl">Acesso restrito</h1>
      <p className="mt-3 text-muted-foreground">Esta conta não é administradora da loja.</p>
      <Button className="mt-6" variant="outline" onClick={() => void safeSignOut()}>Sair</Button>
    </div>
  );
  return <Dashboard email={session.user.email ?? ""} />;
}

function AdminError({ message }: { message: string }) {
  return (
    <div className="mx-auto max-w-lg px-6 py-24 text-center">
      <h1 className="font-display text-3xl">Painel indisponível</h1>
      <p className="mt-3 text-sm text-muted-foreground">{message}</p>
      <div className="mt-6 flex justify-center gap-3">
        <Button variant="outline" onClick={() => window.location.reload()}>Tentar novamente</Button>
        <Button variant="ghost" asChild><Link to="/">Voltar à loja</Link></Button>
      </div>
    </div>
  );
}

function Login() {
  const [mode, setMode] = useState<"in" | "up">("in");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const configIssue = supabaseConfigIssue();
    if (configIssue) {
      toast.error(configIssue);
      return;
    }
    setBusy(true);
    try {
      const res = mode === "in"
        ? await supabase.auth.signInWithPassword({ email, password })
        : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/admin` } });
      if (res.error) toast.error(`Não foi possível autenticar: ${res.error.message}`);
      else if (mode === "up" && !res.data.session) toast.success("Conta criada! Confirme pelo link enviado ao seu e-mail.");
    } catch (error) {
      toast.error(`Não foi possível conectar ao Supabase: ${errorText(error, "verifique a URL e a chave pública")}`);
    } finally {
      setBusy(false);
    }
  };
  return (
    <div className="mx-auto max-w-sm px-6 py-24">
      <img src={storeLogo} alt={STORE_CONFIG.name || "Loja"} className="mx-auto h-20 w-20 object-contain" />
      <h1 className="mt-4 text-center font-display text-3xl">Painel da Loja</h1>
      <form onSubmit={submit} className="mt-8 space-y-4">
        <div><Label htmlFor="email">E-mail</Label><Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} /></div>
        <div><Label htmlFor="password">Senha</Label><Input id="password" type="password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} /></div>
        <Button className="w-full" disabled={busy}>{mode === "in" ? "Entrar" : "Criar conta"}</Button>
      </form>
      <button className="mt-4 w-full text-center text-xs text-muted-foreground hover:text-primary" onClick={() => setMode(mode === "in" ? "up" : "in")}>
        {mode === "in" ? "Primeiro acesso? Criar conta" : "Já tenho conta"}
      </button>
    </div>
  );
}

function Dashboard({ email }: { email: string }) {
  const qc = useQueryClient();
  const [products, setProducts] = useState<Product[]>([]);
  const [form, setForm] = useState<Form>(EMPTY);
  const [bulk, setBulk] = useState("");
  const [announcement, setAnnouncement] = useState("");
  const [coupons, setCoupons] = useState("");
  const [banners, setBanners] = useState<HeroBanner[]>([]);
  const [bannerUrl, setBannerUrl] = useState("");
  const [uploading, setUploading] = useState(false);

  const load = useCallback(async () => {
    try {
      const [productsResult, bannersResult] = await Promise.all([
        supabase.from("products").select("*").eq("store_slug", STORE_SLUG).order("created_at", { ascending: false }),
        supabase.from("hero_banners").select("*").eq("store_slug", STORE_SLUG).order("position", { ascending: true }),
      ]);
      if (productsResult.error) throw productsResult.error;
      if (bannersResult.error) throw bannersResult.error;
      setProducts((productsResult.data ?? []).map((r) => ({ ...r, price: Number(r.price), sale_price: r.sale_price == null ? null : Number(r.sale_price) })) as Product[]);
      setBanners(bannersResult.data ?? []);
      await qc.invalidateQueries({ queryKey: ["products", STORE_SLUG] });
    } catch (error) {
      toast.error(`Não foi possível carregar produtos e banners: ${errorText(error, "verifique as tabelas e as políticas RLS")}`);
      setProducts([]);
      setBanners([]);
    }
  }, [qc]);
  useEffect(() => {
    void load();
    const loadSettings = async () => {
      try {
        const { data, error } = await supabase.from("store_settings").select("*").eq("store_slug", STORE_SLUG).maybeSingle();
        if (error) throw error;
        setAnnouncement(data?.announcement ?? "");
        const c = Array.isArray(data?.coupons) ? (data.coupons as { code: string; percent: number }[]) : [];
        setCoupons(c.map((x) => `${x.code}:${x.percent}`).join(", "));
      } catch (error) {
        toast.error(`Não foi possível carregar as configurações: ${errorText(error, "verifique a tabela store_settings")}`);
      }
    };
    void loadSettings();
  }, [load]);

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const row = toRow(form);
      const { error } = form.id
        ? await supabase.from("products").update(row).eq("id", form.id).eq("store_slug", STORE_SLUG)
        : await supabase.from("products").insert(row);
      if (error) throw error;
      toast.success("Produto salvo");
      setForm(EMPTY);
      await load();
    } catch (error) {
      toast.error(`Não foi possível salvar o produto: ${errorText(error, "verifique a tabela products e as políticas RLS")}`);
    }
  };

  const del = async (id: string) => {
    if (!confirm("Excluir este produto?")) return;
    try {
      const { error } = await supabase.from("products").delete().eq("id", id).eq("store_slug", STORE_SLUG);
      if (error) throw error;
      await load();
    } catch (error) {
      toast.error(`Não foi possível excluir o produto: ${errorText(error, "tente novamente")}`);
    }
  };

  const importBulk = async () => {
    const rows = bulk.split("\n").map((l) => l.trim()).filter(Boolean).map((line) => {
      const [name = "", price = "0", category = "polo", sizes = "", image_url = "", material = "", description = ""] = line.split(";").map((x) => x.trim());
      return toRow({ ...EMPTY, name, price, category, sizes: sizes.replace(/\s+/g, ","), image_url, material, description });
    }).filter((r) => r.name);
    if (!rows.length) {
      toast.error("Nenhuma linha válida");
      return;
    }
    try {
      const { error } = await supabase.from("products").insert(rows);
      if (error) throw error;
      toast.success(`${rows.length} produtos importados`);
      setBulk("");
      await load();
    } catch (error) {
      toast.error(`Não foi possível importar os produtos: ${errorText(error, "verifique os dados e as políticas RLS")}`);
    }
  };

  const saveSettings = async () => {
    try {
      const parsed = list(coupons).map((c) => { const [code = "", pct = "0"] = c.split(":"); return { code: code.trim().toUpperCase(), percent: Number(pct) || 0 }; }).filter((c) => c.code);
      const { error } = await supabase.from("store_settings").upsert({ store_slug: STORE_SLUG, announcement: announcement || null, coupons: parsed });
      if (error) throw error;
      toast.success("Configurações salvas");
      await qc.invalidateQueries({ queryKey: ["store_settings", STORE_SLUG] });
    } catch (error) {
      toast.error(`Não foi possível salvar as configurações: ${errorText(error, "verifique a tabela store_settings e as políticas RLS")}`);
    }
  };

  const handleUpload = async (file: File | undefined, kind: "products" | "banners") => {
    if (!file) return;
    setUploading(true);
    try {
      const url = await uploadStoreAsset(file, kind);
      if (kind === "products") set("image_url", url);
      else setBannerUrl(url);
      toast.success("Imagem enviada");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "Não foi possível enviar a imagem");
    } finally {
      setUploading(false);
    }
  };

  const saveBanner = async () => {
    if (!bannerUrl.trim()) {
      toast.error("Informe uma URL ou envie uma imagem");
      return;
    }
    try {
      const { error } = await supabase.from("hero_banners").insert({
        store_slug: STORE_SLUG,
        image_url: bannerUrl.trim(),
        position: banners.length,
        active: true,
      });
      if (error) throw error;
      setBannerUrl("");
      toast.success("Banner salvo");
      await load();
      await qc.invalidateQueries({ queryKey: ["store_settings", STORE_SLUG] });
    } catch (error) {
      toast.error(`Não foi possível salvar o banner: ${errorText(error, "verifique a tabela hero_banners e as políticas RLS")}`);
    }
  };

  const deleteBanner = async (id: string) => {
    try {
      const { error } = await supabase.from("hero_banners").delete().eq("id", id).eq("store_slug", STORE_SLUG);
      if (error) throw error;
      toast.success("Banner removido");
      await load();
      await qc.invalidateQueries({ queryKey: ["store_settings", STORE_SLUG] });
    } catch (error) {
      toast.error(`Não foi possível remover o banner: ${errorText(error, "tente novamente")}`);
    }
  };

  const set = <K extends keyof Form>(k: K, v: Form[K]) => setForm((f) => ({ ...f, [k]: v }));

  return (
    <div className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div><h1 className="font-display text-3xl">Painel {STORE_CONFIG.name || "da loja"}</h1><p className="text-xs text-muted-foreground">{email}</p></div>
        <div className="flex gap-2"><Button variant="outline" asChild><Link to="/">Ver loja</Link></Button><Button variant="ghost" onClick={() => void safeSignOut()}>Sair</Button></div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.2fr]">
        <form onSubmit={save} className="space-y-4 rounded-md border border-border bg-card p-6">
          <h2 className="font-display text-2xl">{form.id ? "Editar produto" : "Novo produto"}</h2>
          <div><Label>Nome</Label><Input required value={form.name} onChange={(e) => set("name", e.target.value)} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Preço (R$)</Label><Input required placeholder="65,00" value={form.price} onChange={(e) => set("price", e.target.value)} /></div>
            <div><Label>Categoria</Label>
              <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={form.category} onChange={(e) => set("category", e.target.value)}>
                {CATEGORIES.filter((c) => c.id !== "todos").map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><Label>Preço promocional</Label><Input placeholder="Opcional" value={form.sale_price} onChange={(e) => set("sale_price", e.target.value)} /></div>
            <label className="flex items-center gap-2 self-end pb-2 text-sm"><Switch checked={form.is_on_sale} onCheckedChange={(v) => set("is_on_sale", v)} />Em promoção</label>
          </div>
          <div><Label>Tamanhos (separados por vírgula)</Label><Input value={form.sizes} onChange={(e) => set("sizes", e.target.value)} /></div>
          <div><Label>Material</Label><Input value={form.material} onChange={(e) => set("material", e.target.value)} /></div>
          <div><Label>Descrição</Label><Textarea value={form.description} onChange={(e) => set("description", e.target.value)} /></div>
          <div><Label>Foto principal (URL)</Label><Input value={form.image_url} onChange={(e) => set("image_url", e.target.value)} /></div>
          <div><Label>Ou enviar foto principal</Label><Input type="file" accept="image/*" disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], "products")} /></div>
          <div><Label>Outras fotos (URLs separadas por vírgula)</Label><Input value={form.images} onChange={(e) => set("images", e.target.value)} /></div>
          <div><Label>Selo</Label>
            <select className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm" value={form.badge ?? ""} onChange={(e) => set("badge", e.target.value || null)}>
              <option value="">Nenhum</option><option>Mais Vendido</option><option>Novo</option>
            </select>
          </div>
          <div className="flex gap-6">
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.featured} onCheckedChange={(v) => set("featured", v)} />Destaque</label>
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.active} onCheckedChange={(v) => set("active", v)} />Ativo</label>
            <label className="flex items-center gap-2 text-sm"><Switch checked={form.sold_out} onCheckedChange={(v) => set("sold_out", v)} />Esgotado</label>
          </div>
          <div className="flex gap-2"><Button type="submit">Salvar</Button>{form.id && <Button type="button" variant="ghost" onClick={() => setForm(EMPTY)}>Cancelar</Button>}</div>
        </form>

        <div className="space-y-3">
          <h2 className="font-display text-2xl">Produtos ({products.length})</h2>
          {products.length === 0 && <p className="text-sm text-muted-foreground">Nenhum produto cadastrado — a vitrine mostra as peças de demonstração até você cadastrar o primeiro.</p>}
          {products.map((p) => (
            <div key={p.id} className="grid grid-cols-[48px_minmax(0,1fr)_auto] items-center gap-3 rounded-md border border-border p-3">
              {p.image_url ? <img src={p.image_url} alt="" className="h-14 w-12 rounded-sm object-cover" /> : <div className="h-14 w-12 bg-muted" />}
              <div className="min-w-0"><p className="truncate font-medium">{p.name}{!p.active && <span className="ml-2 text-xs text-muted-foreground">(inativo)</span>}</p><p className="text-xs text-primary">{formatBRL(p.price)}</p></div>
              <div className="flex gap-1">
                <Button size="sm" variant="outline" onClick={() => setForm({ ...p, price: String(p.price).replace(".", ","), sale_price: p.sale_price == null ? "" : String(p.sale_price).replace(".", ","), is_on_sale: p.is_on_sale ?? false, sold_out: p.sold_out ?? false, sizes: p.sizes.join(", "), images: p.images.join(", ") })}>Editar</Button>
                <Button size="sm" variant="ghost" onClick={() => del(p.id)}>Excluir</Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="mt-12 grid gap-10 lg:grid-cols-2">
        <div className="space-y-3 rounded-md border border-border bg-card p-6">
          <h2 className="font-display text-2xl">Importação em lote</h2>
          <p className="text-xs text-muted-foreground">Uma peça por linha: <code>Nome; Preço; categoria; Tamanhos; URL da foto; Material; Descrição</code>. Ex.: <code>Polo Branca; 65,00; polo; P M G GG; https://…</code>. Categorias: polo, alfaiataria, basicas, sociais, calcas.</p>
          <Textarea rows={6} value={bulk} onChange={(e) => setBulk(e.target.value)} />
          <Button onClick={importBulk}>Importar</Button>
        </div>
        <div className="space-y-3 rounded-md border border-border bg-card p-6">
          <h2 className="font-display text-2xl">Configurações da loja</h2>
          <div><Label>Barra de anúncio (vazio = texto padrão)</Label><Input value={announcement} onChange={(e) => setAnnouncement(e.target.value)} /></div>
          <div><Label>Cupons (CODIGO:percentual, separados por vírgula)</Label><Input placeholder="TRAJE10:10" value={coupons} onChange={(e) => setCoupons(e.target.value)} /></div>
          <Button onClick={saveSettings}>Salvar configurações</Button>
        </div>
      </div>

      <section className="mt-12 space-y-4 rounded-md border border-border bg-card p-6">
        <h2 className="font-display text-2xl">Banners principais</h2>
        <div className="grid gap-3 md:grid-cols-[1fr_auto_auto]">
          <div><Label>URL da imagem</Label><Input value={bannerUrl} onChange={(e) => setBannerUrl(e.target.value)} placeholder="https://..." /></div>
          <div><Label>Enviar imagem</Label><Input type="file" accept="image/*" disabled={uploading} onChange={(e) => handleUpload(e.target.files?.[0], "banners")} /></div>
          <Button className="self-end" disabled={uploading} onClick={saveBanner}>Adicionar banner</Button>
        </div>
        <p className="text-xs text-muted-foreground">Os banners ativos são exibidos em ordem; sem banners cadastrados, a loja usa /hero.jpg.</p>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {banners.map((banner) => (
            <div key={banner.id} className="overflow-hidden rounded-sm border border-border">
              <img src={banner.image_url} alt="Banner da loja" className="aspect-16/7 w-full object-cover" />
              <div className="flex items-center justify-between p-2"><span className="text-xs text-muted-foreground">Posição {banner.position + 1}</span><Button size="sm" variant="ghost" onClick={() => deleteBanner(banner.id)}>Remover</Button></div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
