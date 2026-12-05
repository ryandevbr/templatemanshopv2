import { createFileRoute } from "@tanstack/react-router";
import AdminPanel from "@/components/admin-panel";
import { STORE_CONFIG } from "@/config/store.config";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: `Painel | ${STORE_CONFIG.name || "Loja"}` }, { name: "robots", content: "noindex" }] }),
  component: AdminPanel,
});
