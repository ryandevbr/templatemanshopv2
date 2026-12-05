import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState, type FormEvent } from "react";
import { toast } from "sonner";
import {
  LogOut,
  Plus,
  Trash2,
  Pencil,
  Upload,
  Image as ImageIcon,
  Package,
  ArrowLeft,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ACTIVE_STORE_SLUG, STORE_CONFIG } from "@/config/store.config";

export const Route = createFileRoute("/admin")({
  component: AdminPage,
});

interface AdminProduct {
  id: string;
  store_slug: string;
  name: string;
  category: string;
  price: number;
  sale_price: number | null;
  is_on_sale: boolean;
  description: string;
  image_url?: string;
  image?: string;
  sizes: string[];
  sold_out: boolean;
  featured: boolean;
}

interface AdminBanner {
  id: string;
  store_slug: string;
  image_url?: string;
  image?: string;
  active: boolean;
}

const cfg = STORE_CONFIG as Record<string, any>;

const SUPABASE_URL = (
  import.meta.env["VITE_SUPABASE_URL"] ||
  cfg["supabaseUrl"] ||
  ""
).replace(/\/+$/, "");

const SUPABASE_ANON_KEY =
  import.meta.env["VITE_SUPABASE_ANON_KEY"] || cfg["supabaseAnonKey"] || "";

const STORE_SLUG = import.meta.env["VITE_STORE_SLUG"] || ACTIVE_STORE_SLUG;
const STORAGE_BUCKET = "store-assets";

const CATEGORY_OPTIONS = [
  { value: "polo", label: "Camisas Gola Polo" },
  { value: "alfaiataria", label: "Alfaiataria & Blazers" },
  { value: "basicas", label: "Básicas Premium" },
  { value: "sociais", label: "Camisas Sociais" },
  { value: "calcas", label: "Calças & Bermudas" },
];

function AdminPage() {
  const [token, setToken] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(false);

  const [products, setProducts] = useState<AdminProduct[]>([]);
  const [banner, setBanner] = useState<AdminBanner | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Formulário de produto
  const [editingId, setEditingId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [category, setCategory] = useState("polo");
  const [price, setPrice] = useState("");
  const [salePrice, setSalePrice] = useState("");
  const [isOnSale, setIsOnSale] = useState(false);
  const [description, setDescription] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [sizesText, setSizesText] = useState("P, M, G, GG");
  const [soldOut, setSoldOut] = useState(false);
  const [featured, setFeatured] = useState(false);

  useEffect(() => {
    const saved = window.localStorage.getItem(`vitrine_admin_token_${STORE_SLUG}`);
    if (saved) setToken(saved);
  }, []);

  useEffect(() => {
    if (token) {
      void loadStoreData(token);
    }
  }, [token]);

  async function handleLogin(e: FormEvent) {
    e.preventDefault();
    if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
      toast.error("Supabase não configurado neste projeto.");
      return;
    }
    setAuthLoading(true);
    try {
      const res = await fetch(`${SUPABASE_URL}/auth/v1/token?grant_type=password`, {
        method: "POST",
        headers: {
          apikey: SUPABASE_ANON_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: email.trim(), password }),
      });
      const data = await res.json();
      if (!res.ok || !data.access_token) {
        toast.error(data.error_description || data.msg || "E-mail ou senha inválidos.");
        return;
      }
      window.localStorage.setItem(`vitrine_admin_token_${STORE_SLUG}`, data.access_token);
      setToken(data.access_token);
      toast.success("Login realizado com sucesso!");
    } catch {
      toast.error("Erro de conexão ao autenticar.");
    } finally {
      setAuthLoading(false);
    }
  }

  function handleLogout() {
    window.localStorage.removeItem(`vitrine_admin_token_${STORE_SLUG}`);
    setToken(null);
  }

  async function loadStoreData(accessToken: string) {
    setLoadingData(true);
    try {
      const headers = {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${accessToken}`,
      };

      const [prodRes, bannerRes] = await Promise.all([
        fetch(
          `${SUPABASE_URL}/rest/v1/products?store_slug=eq.${encodeURIComponent(STORE_SLUG)}&select=*&order=created_at.asc`,
          { headers },
        ),
        fetch(
          `${SUPABASE_URL}/rest/v1/hero_banners?store_slug=eq.${encodeURIComponent(STORE_SLUG)}&select=*`,
          { headers },
        ),
      ]);

      if (prodRes.status === 401) {
        handleLogout();
        toast.error("Sessão expirada. Faça login novamente.");
        return;
      }

      if (prodRes.ok) {
        const rows = await prodRes.json();
        setProducts(Array.isArray(rows) ? rows : []);
      }

      if (bannerRes.ok) {
        const bRows: AdminBanner[] = await bannerRes.json();
        const list = Array.isArray(bRows) ? bRows : [];
        setBanner(list.find((b) => b.active !== false) ?? list[0] ?? null);
      }
    } finally {
      setLoadingData(false);
    }
  }

  async function uploadImageToStorage(file: File, folder: string): Promise<string | null> {
    if (!token) return null;
    setUploading(true);
    try {
      const ext = file.name.split(".").pop() || "jpg";
      const filePath = `${STORE_SLUG}/${folder}/${Date.now()}.${ext}`;
      const uploadRes = await fetch(
        `${SUPABASE_URL}/storage/v1/object/${STORAGE_BUCKET}/${filePath}`,
        {
          method: "POST",
          headers: {
            apikey: SUPABASE_ANON_KEY,
            Authorization: `Bearer ${token}`,
            "Content-Type": file.type || "image/jpeg",
            "x-upsert": "true",
          },
          body: file,
        },
      );

      if (!uploadRes.ok) {
        toast.error("Falha ao enviar imagem. Você pode colar uma URL direta.");
        return null;
      }

      return `${SUPABASE_URL}/storage/v1/object/public/${STORAGE_BUCKET}/${filePath}`;
    } catch {
      toast.error("Erro no upload da imagem.");
      return null;
    } finally {
      setUploading(false);
    }
  }

  async function handleBannerUpload(file: File) {
    if (!token) return;
    const uploadedUrl = await uploadImageToStorage(file, "banners");
    if (!uploadedUrl) return;

    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
      Prefer: "return=representation",
    };

    const res = banner
      ? await fetch(`${SUPABASE_URL}/rest/v1/hero_banners?id=eq.${banner.id}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify({ image_url: uploadedUrl, active: true }),
        })
      : await fetch(`${SUPABASE_URL}/rest/v1/hero_banners`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            store_slug: STORE_SLUG,
            image_url: uploadedUrl,
            active: true,
          }),
        });

    if (res.ok) {
      toast.success("Banner atualizado!");
      await loadStoreData(token);
    } else {
      toast.error("Não foi possível salvar o banner no banco.");
    }
  }

  function startEdit(item: AdminProduct) {
    setEditingId(item.id);
    setName(item.name || "");
    setCategory(item.category || "polo");
    setPrice(String(item.price ?? ""));
    setSalePrice(item.sale_price ? String(item.sale_price) : "");
    setIsOnSale(Boolean(item.is_on_sale));
    setDescription(item.description || "");
    setImageUrl(item.image_url || item.image || "");
    setSizesText(Array.isArray(item.sizes) ? item.sizes.join(", ") : "P, M, G, GG");
    setSoldOut(Boolean(item.sold_out));
    setFeatured(Boolean(item.featured));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function resetForm() {
    setEditingId(null);
    setName("");
    setCategory("polo");
    setPrice("");
    setSalePrice("");
    setIsOnSale(false);
    setDescription("");
    setImageUrl("");
    setSizesText("P, M, G, GG");
    setSoldOut(false);
    setFeatured(false);
  }

  async function handleSaveProduct(e: FormEvent) {
    e.preventDefault();
    if (!token) return;
    if (!name.trim() || !price) {
      toast.error("Preencha o nome e o valor do produto.");
      return;
    }

    const numericPrice = Number.parseFloat(price.replace(",", ".")) || 0;
    const numericSale = salePrice ? Number.parseFloat(salePrice.replace(",", ".")) || null : null;
    const parsedSizes = sizesText
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    const payload = {
      store_slug: STORE_SLUG,
      name: name.trim(),
      category,
      price: numericPrice,
      sale_price: isOnSale ? numericSale : null,
      is_on_sale: isOnSale && Boolean(numericSale),
      description: description.trim(),
      image_url: imageUrl.trim(),
      sizes: parsedSizes,
      sold_out: soldOut,
      featured,
    };

    const headers = {
      apikey: SUPABASE_ANON_KEY,
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };

    const res = editingId
      ? await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${editingId}`, {
          method: "PATCH",
          headers,
          body: JSON.stringify(payload),
        })
      : await fetch(`${SUPABASE_URL}/rest/v1/products`, {
          method: "POST",
          headers,
          body: JSON.stringify(payload),
        });

    if (res.ok) {
      toast.success(editingId ? "Produto atualizado!" : "Produto cadastrado!");
      resetForm();
      await loadStoreData(token);
    } else {
      toast.error("Erro ao salvar produto no banco.");
    }
  }

  async function handleDeleteProduct(id: string) {
    if (!token || !window.confirm("Excluir este produto permanentemente?")) return;
    const res = await fetch(`${SUPABASE_URL}/rest/v1/products?id=eq.${id}`, {
      method: "DELETE",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${token}`,
      },
    });
    if (res.ok) {
      toast.success("Produto removido.");
      await loadStoreData(token);
    } else {
      toast.error("Erro ao excluir produto.");
    }
  }

  if (!token) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background px-4">
        <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-6 shadow-sm">
          <p className="text-xs font-semibold uppercase tracking-widest text-primary">
            Painel da Loja
          </p>
          <h1 className="mt-1 font-display text-2xl font-semibold text-foreground">
            {cfg["name"]}
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Entre com o e-mail e senha cadastrados no Vitrine Studio.
          </p>

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <Label htmlFor="admin-email">E-mail</Label>
              <Input
                id="admin-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label htmlFor="admin-pass">Senha</Label>
              <Input
                id="admin-pass"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="mt-1.5"
              />
            </div>
            <Button type="submit" className="w-full rounded-full" disabled={authLoading}>
              {authLoading ? "Entrando..." : "Acessar Painel"}
            </Button>
          </form>

          <div className="mt-5 text-center">
            <a href="/" className="text-xs text-muted-foreground hover:text-primary">
              ← Voltar para a vitrine
            </a>
          </div>
        </div>
      </div>
    );
  }

  const currentBannerSrc = banner?.image_url || banner?.image;

  return (
    <div className="min-h-screen bg-background pb-16">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-4">
          <div className="flex items-center gap-3">
            <a
              href="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="size-4" />
              Ver site
            </a>
            <span className="text-border">|</span>
            <h1 className="font-display text-lg font-semibold text-foreground">
              Admin — {cfg["name"]}
            </h1>
          </div>
          <Button variant="outline" size="sm" onClick={handleLogout} className="rounded-full">
            <LogOut className="mr-1.5 size-4" />
            Sair
          </Button>
        </div>
      </header>

      <main className="mx-auto mt-8 max-w-5xl space-y-8 px-4">
        {/* Banner Principal */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
                <ImageIcon className="size-5 text-primary" />
                Banner Principal (Hero)
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Recomendado: imagem horizontal (1600x900px) em alta resolução.
              </p>
            </div>
            <label className="inline-flex cursor-pointer items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground hover:opacity-90">
              <Upload className="size-4" />
              {uploading ? "Enviando..." : "Trocar Banner"}
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleBannerUpload(file);
                }}
              />
            </label>
          </div>

          {currentBannerSrc && (
            <div className="mt-4 overflow-hidden rounded-xl border border-border">
              <img
                src={currentBannerSrc}
                alt="Banner atual"
                className="h-44 w-full object-cover"
              />
            </div>
          )}
        </section>

        {/* Cadastro / Edição de Produtos */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="flex items-center gap-2 text-lg font-semibold text-foreground">
            <Package className="size-5 text-primary" />
            {editingId ? "Editar Produto" : "Novo Produto"}
          </h2>

          <form onSubmit={handleSaveProduct} className="mt-5 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="prod-name">Nome do Produto *</Label>
              <Input
                id="prod-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex.: Camisa Polo Piquet Premium"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="prod-cat">Categoria</Label>
              <select
                id="prod-cat"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="mt-1 flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {CATEGORY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <Label htmlFor="prod-price">Preço (R$) *</Label>
              <Input
                id="prod-price"
                required
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="129,90"
                className="mt-1"
              />
            </div>

            <div>
              <Label htmlFor="prod-sizes">Tamanhos (separados por vírgula)</Label>
              <Input
                id="prod-sizes"
                value={sizesText}
                onChange={(e) => setSizesText(e.target.value)}
                placeholder="P, M, G, GG"
                className="mt-1"
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="prod-desc">Descrição</Label>
              <Textarea
                id="prod-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Tecido 100% algodão peruano, modelagem slim..."
                className="mt-1"
              />
            </div>

            <div className="sm:col-span-2">
              <Label htmlFor="prod-img">Foto do Produto (Upload ou URL)</Label>
              <div className="mt-1 flex flex-wrap gap-2">
                <Input
                  id="prod-img"
                  value={imageUrl}
                  onChange={(e) => setImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1"
                />
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-input bg-background px-3 py-2 text-sm font-medium hover:bg-accent">
                  <Upload className="size-4" />
                  Enviar foto
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={uploading}
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const url = await uploadImageToStorage(file, "products");
                      if (url) setImageUrl(url);
                    }}
                  />
                </label>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-6 sm:col-span-2">
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={isOnSale}
                  onChange={(e) => setIsOnSale(e.target.checked)}
                />
                Em promoção
              </label>

              {isOnSale && (
                <div className="w-40">
                  <Input
                    value={salePrice}
                    onChange={(e) => setSalePrice(e.target.value)}
                    placeholder="Preço promo (R$)"
                  />
                </div>
              )}

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                Destaque
              </label>

              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={soldOut}
                  onChange={(e) => setSoldOut(e.target.checked)}
                />
                Esgotado
              </label>
            </div>

            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" className="rounded-full" disabled={uploading}>
                <Plus className="mr-1.5 size-4" />
                {editingId ? "Salvar Alterações" : "Cadastrar Produto"}
              </Button>
              {editingId && (
                <Button type="button" variant="outline" onClick={resetForm} className="rounded-full">
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </section>

        {/* Lista de Produtos */}
        <section className="rounded-2xl border border-border bg-card p-6">
          <h2 className="text-lg font-semibold text-foreground">
            Produtos Cadastrados ({products.length})
          </h2>

          {loadingData ? (
            <p className="mt-4 text-sm text-muted-foreground">Carregando catálogo...</p>
          ) : products.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">
              Nenhum produto cadastrado no banco ainda. O site está exibindo o catálogo de demonstração.
            </p>
          ) : (
            <ul className="mt-4 divide-y divide-border">
              {products.map((item) => {
                const thumb = item.image_url || item.image;
                return (
                  <li key={item.id} className="flex items-center justify-between gap-4 py-3">
                    <div className="flex items-center gap-3">
                      {thumb ? (
                        <img
                          src={thumb}
                          alt={item.name}
                          className="size-12 rounded-lg object-cover"
                        />
                      ) : (
                        <div className="flex size-12 items-center justify-center rounded-lg bg-muted text-xs text-muted-foreground">
                          Sem foto
                        </div>
                      )}
                      <div>
                        <p className="font-medium text-foreground">{item.name}</p>
                        <p className="text-xs text-muted-foreground">
                          R$ {Number(item.price).toFixed(2).replace(".", ",")} • {item.category}
                          {item.sold_out ? " • Esgotado" : ""}
                        </p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => startEdit(item)}
                        aria-label="Editar"
                      >
                        <Pencil className="size-4" />
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => void handleDeleteProduct(item.id)}
                        aria-label="Excluir"
                      >
                        <Trash2 className="size-4 text-destructive" />
                      </Button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </main>
    </div>
  );
}