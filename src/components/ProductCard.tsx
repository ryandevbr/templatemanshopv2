import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { useCart } from "@/lib/cart";
import { formatBRL } from "@/lib/currency";
import type { Product } from "@/lib/products";

export function SizePicker({ sizes, value, onChange }: { sizes: string[]; value: string; onChange: (s: string) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {sizes.map((s) => (
        <button key={s} type="button" onClick={() => onChange(s)} aria-pressed={value === s}
          className={`h-8 min-w-8 rounded-sm border px-2 text-xs transition-colors ${value === s ? "border-primary bg-primary text-primary-foreground" : "border-border hover:border-primary"}`}>
          {s}
        </button>
      ))}
    </div>
  );
}

export function ProductCard({ p }: { p: Product }) {
  const { add } = useCart();
  const [size, setSize] = useState(p.sizes[0] ?? "Único");
  const price = p.is_on_sale && p.sale_price != null ? p.sale_price : p.price;
  return (
    <article className="group flex flex-col">
      <Link to="/produto/$id" params={{ id: p.id }} className="relative block aspect-3/4 overflow-hidden rounded-sm bg-secondary">
        <img src={p.image_url} alt={p.name} loading="lazy" className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
        {p.badge && <span className="absolute left-3 top-3 bg-primary px-2.5 py-1 text-[10px] font-semibold uppercase tracking-widest text-primary-foreground">{p.badge}</span>}
      </Link>
      <div className="mt-4 flex flex-1 flex-col gap-3">
        <div>
          <Link to="/produto/$id" params={{ id: p.id }} className="font-display text-xl leading-tight hover:text-primary">{p.name}</Link>
          {p.sold_out && <p className="mt-1 text-xs font-semibold uppercase text-destructive">Esgotado</p>}
          <p className="mt-1 font-semibold text-primary">{formatBRL(price)}</p>
        </div>
        {p.sizes.length > 0 && <SizePicker sizes={p.sizes} value={size} onChange={setSize} />}
        <Button className="mt-auto w-full" disabled={p.sold_out} onClick={() => add(p, size)}>{p.sold_out ? "Indisponível" : "Adicionar à Sacola"}</Button>
      </div>
    </article>
  );
}
