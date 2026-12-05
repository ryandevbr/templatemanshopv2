import { describe, expect, it } from "vitest";
import { parseBRL } from "@/lib/currency";

describe("parseBRL", () => {
  it("65,00 vira 65", () => expect(parseBRL("65,00")).toBe(65));
  it("R$ 1.299,90 vira 1299.9", () => expect(parseBRL("R$ 1.299,90")).toBe(1299.9));
  it("mantém valor inteiro digitado", () => expect(parseBRL("189")).toBe(189));
  it("1.200 vira 1200", () => expect(parseBRL("1.200")).toBe(1200));
});
