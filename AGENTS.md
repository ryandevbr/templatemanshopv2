## Project rules
- Store identity, contact and theme live in `src/config/store.config.ts` (`STORE_CONFIG`, keys fixed by the Vitrine Studio contract); read from it instead of hard-coding store data.
- `applyStoreTheme`/`storeThemeVars` (src/lib/theme.ts) push `STORE_CONFIG.theme` into `--primary/--background/--foreground/--ring` on <html>, so config edits recolor the site.
- Every product/settings query and write filters or sets `store_slug = STORE_CONFIG.storeSlug` (multi-tenant tables).
- Storefront falls back to `DEMO_PRODUCTS` when the products query errors or returns nothing.
- Admin access: Supabase Auth + `user_roles` admin role; the first account created gets admin via trigger.
- Prices typed in admin go through `parseBRL` (src/lib/currency.ts, tested) and are stored exactly as typed.
- Stack is TanStack Start: no src/App.tsx or vercel.json; the splash renders from `__root.tsx`, and hosting handles deep links.
