# templatemanshopv2

Storefront built with TanStack Start, React, TypeScript, and Tailwind CSS.

## Backend configuration

Copy `.env.example` to `.env` and set the credentials for your Supabase project. Keep `.env` local and configure the same variables in your deployment environment.

## Local development

Requires Node.js and npm.

```sh
npm install
npm run dev
```

## Production build

```sh
npm run build
```

```
templatemanshopv2
├─ .prettierignore
├─ .prettierrc
├─ AGENTS.md
├─ bun.lock
├─ bunfig.toml
├─ components.json
├─ drizzle
│  ├─ migrations
│  │  ├─ 0000_store_schema.sql
│  │  └─ meta
│  │     ├─ 0000_snapshot.json
│  │     └─ _journal.json
│  └─ schema.ts
├─ drizzle.config.ts
├─ eslint.config.js
├─ package-lock.json
├─ package.json
├─ public
│  ├─ favicon.png
│  ├─ hero.jpg
│  ├─ logo.png
│  ├─ og-image.jpg
│  ├─ products
│  │  ├─ basicos.jpg
│  │  ├─ blazer.jpg
│  │  ├─ calcas.jpg
│  │  ├─ polo.jpg
│  │  └─ xadrez.jpg
│  └─ robots.txt
├─ README.md
├─ src
│  ├─ components
│  │  ├─ admin-panel.tsx
│  │  ├─ CartDrawer.tsx
│  │  ├─ ProductCard.tsx
│  │  ├─ SplashScreen.tsx
│  │  ├─ StoreLayout.tsx
│  │  └─ ui
│  │     ├─ accordion.tsx
│  │     ├─ alert-dialog.tsx
│  │     ├─ alert.tsx
│  │     ├─ aspect-ratio.tsx
│  │     ├─ avatar.tsx
│  │     ├─ badge.tsx
│  │     ├─ breadcrumb.tsx
│  │     ├─ button.tsx
│  │     ├─ calendar.tsx
│  │     ├─ card.tsx
│  │     ├─ carousel.tsx
│  │     ├─ chart.tsx
│  │     ├─ checkbox.tsx
│  │     ├─ collapsible.tsx
│  │     ├─ command.tsx
│  │     ├─ context-menu.tsx
│  │     ├─ dialog.tsx
│  │     ├─ drawer.tsx
│  │     ├─ dropdown-menu.tsx
│  │     ├─ form.tsx
│  │     ├─ hover-card.tsx
│  │     ├─ input-otp.tsx
│  │     ├─ input.tsx
│  │     ├─ label.tsx
│  │     ├─ menubar.tsx
│  │     ├─ navigation-menu.tsx
│  │     ├─ pagination.tsx
│  │     ├─ popover.tsx
│  │     ├─ progress.tsx
│  │     ├─ radio-group.tsx
│  │     ├─ resizable.tsx
│  │     ├─ scroll-area.tsx
│  │     ├─ select.tsx
│  │     ├─ separator.tsx
│  │     ├─ sheet.tsx
│  │     ├─ sidebar.tsx
│  │     ├─ skeleton.tsx
│  │     ├─ slider.tsx
│  │     ├─ sonner.tsx
│  │     ├─ switch.tsx
│  │     ├─ table.tsx
│  │     ├─ tabs.tsx
│  │     ├─ textarea.tsx
│  │     ├─ toggle-group.tsx
│  │     ├─ toggle.tsx
│  │     └─ tooltip.tsx
│  ├─ config
│  │  └─ store.config.ts
│  ├─ hooks
│  │  └─ use-mobile.tsx
│  ├─ integrations
│  │  └─ supabase
│  │     ├─ auth-attacher.ts
│  │     ├─ auth-middleware.ts
│  │     ├─ client.server.ts
│  │     ├─ client.ts
│  │     ├─ cron-auth.ts
│  │     └─ types.ts
│  ├─ lib
│  │  ├─ cart.tsx
│  │  ├─ currency.ts
│  │  ├─ error-capture.ts
│  │  ├─ error-page.ts
│  │  ├─ products.ts
│  │  ├─ theme.ts
│  │  └─ utils.ts
│  ├─ router.tsx
│  ├─ routes
│  │  ├─ admin.tsx
│  │  ├─ index.tsx
│  │  ├─ produto.$id.tsx
│  │  ├─ README.md
│  │  └─ __root.tsx
│  ├─ routeTree.gen.ts
│  ├─ server.ts
│  ├─ start.ts
│  ├─ styles.css
│  └─ test
│     ├─ app-routing.test.tsx
│     ├─ currency.test.ts
│     └─ setup.ts
├─ supabase
│  └─ config.toml
├─ tsconfig.json
├─ vite.config.ts
└─ vitest.config.ts

```