import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Menu, ShoppingBag, X, MessageCircle, MapPin, Clock, Instagram } from "lucide-react";
import { useCart } from "@/lib/cart";
import { settingsQuery } from "@/lib/products";
import { STORE_CONFIG } from "@/config/store.config";
import type { FlexibleStoreConfig } from "@/types/store";
import { storeLogo, storeTagline, storeWhatsapp, whatsappLink } from "@/lib/store-config";

const storeConfig = STORE_CONFIG as FlexibleStoreConfig;

function physicalAddress(): string {
  const physical = storeConfig.physicalStore;
  if (physical && typeof physical === "object") {
    return physical.address || physical.cityState || storeConfig.address || "";
  }
  return storeConfig.address || "";
}

function physicalHours(): string {
  const physical = storeConfig.physicalStore;
  if (physical && typeof physical === "object") {
    return physical.hours || physical.openingHours || storeConfig.openingHours || "";
  }
  return storeConfig.openingHours || "";
}

const NAV = [
  { label: "Novidades", cat: "todos" },
  { label: "Camisas Polo", cat: "polo" },
  { label: "Alfaiataria & Blazers", cat: "alfaiataria" },
  { label: "Básicos Premium", cat: "basicas" },
];

export function AnnouncementBar() {
  const { data } = useQuery(settingsQuery);
  const address = physicalAddress();
  const hours = physicalHours();
  const fallbackAnnouncement = [storeConfig.defaultAnnouncement, address, hours, storeWhatsapp ? "Peça pelo WhatsApp" : ""].filter(Boolean).join(" • ");
  return (
    <div className="bg-primary px-4 py-2 text-center text-[11px] font-medium tracking-wide text-primary-foreground sm:text-xs">
      {data?.announcement || fallbackAnnouncement}
    </div>
  );
}

export function StoreHeader() {
  const { count, setOpen } = useCart();
  const [menu, setMenu] = useState(false);
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur-md">
      <div className="mx-auto flex h-20 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <button className="lg:hidden" aria-label="Menu" onClick={() => setMenu(!menu)}>{menu ? <X /> : <Menu />}</button>
        <Link to="/" className="flex items-center gap-3">
          <img src={storeLogo} alt={STORE_CONFIG.name || "Loja"} className="h-14 w-14 object-contain" />
          <span className="hidden font-display text-xl tracking-[0.2em] sm:inline">{STORE_CONFIG.name || "Loja"}</span>
        </Link>
        <nav className="hidden items-center gap-7 lg:flex">
          {NAV.map((n) => (
            <Link key={n.label} to="/" search={{ cat: n.cat }} hash="catalogo" className="text-xs uppercase tracking-[0.18em] text-foreground/80 transition-colors hover:text-primary">{n.label}</Link>
          ))}
          <Link to="/" hash="loja" className="text-xs uppercase tracking-[0.18em] text-foreground/80 hover:text-primary">Loja Física</Link>
        </nav>
        <button onClick={() => setOpen(true)} aria-label="Abrir sacola" className="relative p-2">
          <ShoppingBag className="h-6 w-6" />
          {count > 0 && <span className="absolute -right-0.5 -top-0.5 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground">{count}</span>}
        </button>
      </div>
      {menu && (
        <nav className="flex flex-col gap-4 border-t border-border px-6 py-5 lg:hidden">
          {NAV.map((n) => (
            <Link key={n.label} to="/" search={{ cat: n.cat }} hash="catalogo" onClick={() => setMenu(false)} className="text-sm uppercase tracking-widest">{n.label}</Link>
          ))}
          <Link to="/" hash="loja" onClick={() => setMenu(false)} className="text-sm uppercase tracking-widest">Loja Física</Link>
        </nav>
      )}
    </header>
  );
}

export function StoreFooter() {
  const physicalStore = storeConfig.physicalStore;
  const showPhysicalStore = typeof physicalStore === "object" && physicalStore !== null
    ? physicalStore.active !== false
    : physicalStore !== false;
  const address = physicalAddress();
  const openingHours = physicalHours();
  const instagramHandle = storeConfig.instagramHandle || storeConfig.instagram || "";
  const instagramUrl = storeConfig.instagramUrl || (instagramHandle.startsWith("http")
    ? instagramHandle
    : instagramHandle ? `https://instagram.com/${instagramHandle.replace(/^@/, "")}` : "");
  return (
    <footer id="loja" className="scroll-mt-24">
      {showPhysicalStore && <section className="bg-cream text-cream-foreground">
        <div className="mx-auto grid max-w-7xl gap-10 px-6 py-20 md:grid-cols-2">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-primary">Visite-nos</p>
            <h2 className="mt-3 font-display text-4xl md:text-5xl">{typeof physicalStore === "object" && physicalStore?.title ? physicalStore.title : "Nossa Loja Física"}</h2>
            <p className="mt-4 max-w-md text-cream-foreground/70">Venha provar as peças pessoalmente e receber atendimento de quem entende de estilo masculino.</p>
          </div>
          <ul className="space-y-5 text-sm">
            {address && <li className="flex gap-3"><MapPin className="h-5 w-5 shrink-0 text-primary" />{address}</li>}
            {openingHours && <li className="flex gap-3"><Clock className="h-5 w-5 shrink-0 text-primary" />{openingHours}</li>}
            {storeWhatsapp && <li className="flex gap-3"><MessageCircle className="h-5 w-5 shrink-0 text-primary" /><a href={whatsappLink()} target="_blank" rel="noreferrer" className="hover:underline">{STORE_CONFIG.whatsappDisplay || storeWhatsapp}</a></li>}
            {instagramUrl && <li className="flex gap-3"><Instagram className="h-5 w-5 shrink-0 text-primary" /><a href={instagramUrl} target="_blank" rel="noreferrer" className="hover:underline">{instagramHandle}</a></li>}
          </ul>
        </div>
      </section>}
      <div className="border-t border-border bg-background px-6 py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} {STORE_CONFIG.name || "Loja"} — {storeTagline}
        <Link to="/admin" className="ml-3 text-[10px] opacity-40 transition-opacity hover:opacity-100">Admin</Link>
      </div>
    </footer>
  );
}

export function WhatsAppFloat() {
  if (!storeWhatsapp) return null;
  return (
    <a href={whatsappLink(`Olá! Vim pelo site da ${STORE_CONFIG.name || "loja"}.`)} target="_blank" rel="noreferrer" aria-label="Falar no WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-whatsapp text-whatsapp-foreground shadow-lg transition-transform hover:scale-110">
      <MessageCircle className="h-7 w-7" />
    </a>
  );
}
