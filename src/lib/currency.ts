/** Parses Brazilian currency text ("65,00", "R$ 1.299,90", "65") into a number, keeping the typed value exactly. */
export function parseBRL(input: string | number): number {
  if (typeof input === "number") return input;
  let s = input.replace(/R\$|\s/g, "").trim();
  if (!s) return 0;
  if (s.includes(",")) s = s.replace(/\./g, "").replace(",", ".");
  else if (/^\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, "");
  const n = Number(s);
  return Number.isFinite(n) ? Math.round(n * 100) / 100 : 0;
}

export const formatBRL = (n: number) =>
  n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
