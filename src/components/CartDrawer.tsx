import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useCart } from "@/lib/cart";
import { formatBRL } from "@/lib/currency";
import { settingsQuery, type Coupon } from "@/lib/products";
import { STORE_CONFIG } from "@/config/store.config";
import { whatsappLink } from "@/lib/store-config";

export function CartDrawer() {
  const { items, open, setOpen, setQty, remove, subtotal } = useCart();
  const { data: settings } = useQuery(settingsQuery);
  const [code, setCode] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [msg, setMsg] = useState("");

  const discount = coupon ? Math.round(subtotal * coupon.percent) / 100 : 0;
  const total = subtotal - discount;

  const apply = () => {
    const c = settings?.coupons.find((x) => x.code.toUpperCase() === code.trim().toUpperCase());
    if (c) { setCoupon(c); setMsg(`Cupom ${c.code} aplicado: ${c.percent}% off`); }
    else { setCoupon(null); setMsg("Cupom inválido"); }
  };

  const checkout = () => {
    const lines = items.map((i) => `- ${i.qty}x ${i.name} (Tam. ${i.size}) — ${formatBRL(i.price * i.qty)}`);
    const text = [
      `Olá! Gostaria de fazer este pedido na ${STORE_CONFIG.name || "loja"}:`, "", ...lines, "",
      `Subtotal: ${formatBRL(subtotal)}`,
      ...(coupon ? [`Cupom ${coupon.code}: -${formatBRL(discount)}`] : []),
      `*Total: ${formatBRL(total)}*`,
    ].join("\n");
    window.open(whatsappLink(text), "_blank");
  };

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetContent className="flex w-full flex-col border-border bg-card text-card-foreground sm:max-w-md">
        <SheetHeader>
          <SheetTitle className="font-display text-2xl text-foreground">Sua Sacola</SheetTitle>
        </SheetHeader>
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 text-muted-foreground">
            <ShoppingBag className="h-10 w-10" />
            <p>Sua sacola está vazia.</p>
          </div>
        ) : (
          <>
            <div className="flex-1 space-y-4 overflow-y-auto px-4">
              {items.map((i) => (
                <div key={i.key} className="grid grid-cols-[64px_minmax(0,1fr)_auto] gap-3 border-b border-border pb-4">
                  <img src={i.image} alt={i.name} className="h-20 w-16 rounded-sm object-cover" />
                  <div className="min-w-0">
                    <p className="truncate font-medium">{i.name}</p>
                    <p className="text-xs text-muted-foreground">Tamanho {i.size}</p>
                    <div className="mt-2 flex items-center gap-2">
                      <button aria-label="Diminuir" onClick={() => setQty(i.key, i.qty - 1)} className="rounded border border-border p-1"><Minus className="h-3 w-3" /></button>
                      <span className="w-6 text-center text-sm">{i.qty}</span>
                      <button aria-label="Aumentar" onClick={() => setQty(i.key, i.qty + 1)} className="rounded border border-border p-1"><Plus className="h-3 w-3" /></button>
                    </div>
                  </div>
                  <div className="flex flex-col items-end justify-between">
                    <span className="text-sm font-semibold text-primary">{formatBRL(i.price * i.qty)}</span>
                    <button aria-label="Remover" onClick={() => remove(i.key)} className="text-muted-foreground hover:text-destructive"><Trash2 className="h-4 w-4" /></button>
                  </div>
                </div>
              ))}
            </div>
            <div className="space-y-3 border-t border-border p-4">
              <div className="flex gap-2">
                <Input placeholder="Cupom de desconto" value={code} onChange={(e) => setCode(e.target.value)} className="bg-background" />
                <Button variant="outline" onClick={apply}>Aplicar</Button>
              </div>
              {msg && <p className="text-xs text-muted-foreground">{msg}</p>}
              <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatBRL(subtotal)}</span></div>
              {coupon && <div className="flex justify-between text-sm text-primary"><span>Desconto</span><span>-{formatBRL(discount)}</span></div>}
              <div className="flex justify-between text-lg font-semibold"><span>Total</span><span>{formatBRL(total)}</span></div>
              <Button onClick={checkout} className="h-12 w-full">Finalizar Pedido no WhatsApp</Button>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}
