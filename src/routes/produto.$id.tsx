import { useState } from "react";
import { createFileRoute, Link, notFound, type ErrorComponentProps } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SizePicker } from "@/components/ProductCard";
import { useCart } from "@/lib/cart";
import { formatBRL } from "@/lib/currency";
import { productImages, productsQuery } from "@/lib/products";
import { STORE_CONFIG } from "@/config/store.config";
import { storeWhatsapp, whatsappLink } from "@/lib/store-config";

export const Route = createFileRoute("/produto/$id")({
  loader: async ({ context, params }) => {
    const all = await context.queryClient.ensureQueryData(productsQuery);
    const p = all.find((x) => x.id === params.id);
    if (!p) throw notFound();
    return { name: p.name, description: p.description };
  },
  head: ({ loaderData }) => ({
    meta: loaderData
      ? [
          { title: `${loaderData.name} | ${STORE_CONFIG.name || "Loja"}` },
          { name: "description", content: loaderData.description },
          { property: "og:title", content: loaderData.name },
          { property: "og:description", content: loaderData.description },
          { property: "og:type", content: "product" },
          { name: "twitter:card", content: "summary_large_image" },
        ]
      : [{ title: `Produto | ${STORE_CONFIG.name || "Loja"}` }, { name: "robots", content: "noindex" }],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <div className="mx-auto max-w-xl px-6 py-32 text-center">
      <h1 className="font-display text-4xl">Peça não encontrada</h1>
      <Link to="/" className="mt-6 inline-block text-primary underline">Voltar à vitrine</Link>
    </div>
  ),
  errorComponent: ({ error }: ErrorComponentProps) => <div className="px-6 py-32 text-center">{error instanceof Error ? error.message : "Erro ao carregar"}</div>,
});

function ProductPage() {
  const { id } = Route.useParams();
  const { data } = useSuspenseQuery(productsQuery);
  const p = data.find((x) => x.id === id)!;
  const imgs = productImages(p);
  const price = p.is_on_sale && p.sale_price != null ? p.sale_price : p.price;
  const [active, setActive] = useState(imgs[0] ?? "");
  const [size, setSize] = useState(p.sizes[0] ?? "Único");
  const { add } = useCart();

  return (
    <div className="mx-auto max-w-7xl px-6 py-12">
      <Link to="/" hash="catalogo" className="inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" />Voltar</Link>
      <div className="mt-8 grid gap-12 md:grid-cols-2">
        <div>
          <div className="aspect-3/4 overflow-hidden rounded-sm bg-secondary"><img src={active} alt={p.name} className="h-full w-full object-cover" /></div>
          {imgs.length > 1 && (
            <div className="mt-3 flex gap-2">
              {imgs.map((src) => (
                <button key={src} onClick={() => setActive(src)} className={`h-24 w-18 overflow-hidden rounded-sm border-2 ${active === src ? "border-primary" : "border-transparent"}`}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>
        <div className="flex flex-col gap-6">
          {p.badge && <span className="w-fit bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-primary-foreground">{p.badge}</span>}
          <h1 className="font-display text-4xl md:text-5xl">{p.name}</h1>
          {p.sold_out && <p className="text-sm font-semibold uppercase text-destructive">Produto esgotado</p>}
          <p className="text-2xl font-semibold text-primary">{formatBRL(price)}</p>
          <p className="leading-relaxed text-foreground/75">{p.description}</p>
          {p.material && <p className="text-sm"><span className="text-muted-foreground">Material: </span>{p.material}</p>}
          {p.sizes.length > 0 && (
            <div><p className="mb-2 text-xs uppercase tracking-widest text-muted-foreground">Tamanhos disponíveis</p><SizePicker sizes={p.sizes} value={size} onChange={setSize} /></div>
          )}
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button size="lg" className="h-12 flex-1" disabled={p.sold_out} onClick={() => add(p, size)}>{p.sold_out ? "Indisponível" : "Adicionar à Sacola"}</Button>
            {storeWhatsapp && !p.sold_out && <Button size="lg" variant="outline" className="h-12 flex-1 border-primary bg-transparent text-foreground hover:bg-primary/10" asChild>
              <a href={whatsappLink(`Olá! Quero comprar: ${p.name} (Tam. ${size}) — ${formatBRL(price)}`)} target="_blank" rel="noreferrer">Comprar agora no WhatsApp</a>
            </Button>}
          </div>
        </div>
      </div>
    </div>
  );
}
