import { createFileRoute, Link } from "@tanstack/react-router";
import { useSuspenseQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ProductCard } from "@/components/ProductCard";
import { CATEGORIES, productsQuery, settingsQuery } from "@/lib/products";
import { STORE_CONFIG } from "@/config/store.config";
import type { FlexibleStoreConfig } from "@/types/store";
import { storeTagline, storeWhatsapp, whatsappLink } from "@/lib/store-config";

export const Route = createFileRoute("/")({
  validateSearch: (s: Record<string, unknown>): { cat?: string } =>
    typeof s["cat"] === "string" ? { cat: s["cat"] } : {},
  loader: ({ context }) =>
    Promise.all([context.queryClient.ensureQueryData(productsQuery), context.queryClient.ensureQueryData(settingsQuery)]),
  head: () => ({
    meta: [
      { title: `${STORE_CONFIG.name || "Loja"}${storeTagline ? ` — ${storeTagline}` : ""}` },
      { name: "description", content: storeTagline },
      { property: "og:title", content: STORE_CONFIG.name || "Loja" },
      { property: "og:description", content: storeTagline },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Index() {
  const storeConfig = STORE_CONFIG as FlexibleStoreConfig;
  const { data: products } = useSuspenseQuery(productsQuery);
  const { data: settings } = useSuspenseQuery(settingsQuery);
  const { cat = "todos" } = Route.useSearch();
  const list = cat === "todos" ? products : products.filter((p) => p.category === cat);

  return (
    <>
      <section className="relative isolate overflow-hidden">
        <img src={settings.hero_banner_url || settings.banner_url || "/hero.jpg"} alt="" fetchPriority="high" className="absolute inset-0 -z-10 h-full w-full object-cover object-right opacity-70" />
        <div className="absolute inset-0 -z-10 bg-linear-to-r from-background via-background/85 to-background/10" />
        <div className="mx-auto flex min-h-[78vh] max-w-7xl flex-col justify-center px-6 py-24">
          <p className="text-xs uppercase tracking-[0.4em] text-primary">{storeConfig.hero?.badge || STORE_CONFIG.name || "Destaques da loja"}</p>
          <h1 className="mt-5 max-w-2xl font-display text-5xl leading-[1.05] md:text-7xl">{settings.hero_title || storeConfig.hero?.title || storeTagline}</h1>
          <p className="mt-6 max-w-xl text-base text-foreground/75 md:text-lg">
            {settings.hero_subtitle || storeConfig.hero?.subtitle || "Conheça as novidades e encontre suas próximas peças favoritas."}
          </p>
          <div className="mt-10 flex flex-wrap gap-3">
            <Button size="lg" className="h-12 px-8" onClick={() => document.getElementById("catalogo")?.scrollIntoView({ behavior: "smooth" })}>{storeConfig.hero?.primaryCta || "Explorar Catálogo"}</Button>
            {storeWhatsapp && <Button size="lg" variant="outline" className="h-12 border-primary bg-transparent px-8 text-foreground hover:bg-primary/10" asChild>
              <a href={whatsappLink()} target="_blank" rel="noreferrer">{storeConfig.hero?.whatsappCta || "Falar no WhatsApp"}</a>
            </Button>}
          </div>
        </div>
      </section>

      <section id="catalogo" className="scroll-mt-24 bg-background py-20">
        <div className="mx-auto max-w-7xl px-6">
          <div className="text-center">
            <p className="text-xs uppercase tracking-[0.35em] text-primary">Catálogo</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">Escolha o seu estilo</h2>
          </div>
          <div className="mt-10 flex gap-2 overflow-x-auto pb-2 sm:flex-wrap sm:justify-center">
            {CATEGORIES.map((c) => (
              <Link key={c.id} to="/" search={{ cat: c.id }} resetScroll={false}
                className={`shrink-0 rounded-full border px-5 py-2 text-xs uppercase tracking-widest transition-colors ${cat === c.id ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>
                {c.label}{"note" in c ? <span className="ml-1 normal-case tracking-normal opacity-75">({c.note})</span> : null}
              </Link>
            ))}
          </div>
          <div className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">
            {list.map((p) => <ProductCard key={p.id} p={p} />)}
          </div>
          {list.length === 0 && <p className="mt-12 text-center text-muted-foreground">Nenhuma peça nesta categoria ainda.</p>}
        </div>
      </section>
    </>
  );
}
