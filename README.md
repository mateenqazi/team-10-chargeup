# Volt2Grid — Vehicle-to-Grid Marketplace Platform

Volt2Grid is a vehicle-to-grid (V2G) marketplace that connects EV fleet operators with grid operators and energy buyers. Fleet owners can sell stored battery energy back to the grid, monitor performance, and protect long-term battery health through managed plans.

This repository contains the full web application: marketing site, authenticated dashboard, listings marketplace, grid storage tools, smart meter views, and onboarding flow.

---

## Table of Contents

- [Overview](#overview)
- [Key Features](#key-features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [Routes](#routes)
- [Components](#components)
- [Design System & Theming](#design-system--theming)
- [Animations](#animations)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Environment Variables](#environment-variables)
- [Deployment](#deployment)
- [Contributing](#contributing)
- [License](#license)

---

## Overview

Volt2Grid is the middle layer between EV fleets and the energy grid. We provide:

- A **marketplace** where buyers (utilities, aggregators, microgrid operators) discover available V2G capacity.
- A **fleet dashboard** with revenue tracking, smart-meter telemetry, and battery health analytics.
- **Managed plans** that optimise charge/discharge cycles to maximise revenue without degrading batteries.
- **Onboarding tooling** (assessment plans, grid storage calculator, revenue calculator) to evaluate ROI before commit.

## Key Features

- **Vehicle-to-Grid Marketplace** — list available capacity, browse listings, message providers, reserve capacity, and book appointments.
- **Fleet Dashboard** — real-time energy flow, earnings, and SoC monitoring with the SMARD-style load chart.
- **Grid Storage Calculator** — estimate how much capacity a fleet can offer back to the grid.
- **Revenue Calculator** — model earnings based on tariff, fleet size, and dispatch frequency.
- **Battery Health Plans** — opinionated discharge plans to preserve long-term battery health.
- **Smart Meters** — surfaced telemetry view for fleet operators.
- **Assessment Plan** — guided readiness assessment for new operators.
- **Authentication** — login flow gated routes for dashboard, listings, and fleet tooling.
- **Light / Dark Theme** — green-accented theme with a header toggle; fully tokenised in `src/styles.css`.
- **Animated Backgrounds** — topic-aware motion backgrounds (energy flow, grid pulses, etc.) across pages.
- **FAQ Section** — accordion-driven FAQ on the landing page covering product, pricing, onboarding, and hardware questions.

## Tech Stack

| Layer | Choice |
|-------|--------|
| Framework | [TanStack Start](https://tanstack.com/start) v1 (React 19, SSR + server functions) |
| Build tool | Vite 7 |
| Routing | TanStack Router (file-based, `src/routes/`) |
| Data | TanStack Query 5 |
| Styling | Tailwind CSS v4 (via `src/styles.css` + `@tailwindcss/vite`) |
| UI primitives | shadcn/ui + Radix UI |
| Animation | Framer Motion |
| Forms | React Hook Form + Zod (`@hookform/resolvers`) |
| Icons | lucide-react |
| Runtime target | Edge (Cloudflare Workers compatible) |
| Language | TypeScript (strict) |
| Package manager | Bun |

## Project Structure

```
.
├── public/                      # Static assets served as-is
├── src/
│   ├── components/              # Reusable UI + feature components
│   │   ├── ui/                  # shadcn/ui primitives
│   │   ├── AnimatedBackground.tsx
│   │   ├── About.tsx
│   │   ├── BookAppointmentDialog.tsx
│   │   ├── EnergyDashboard.tsx
│   │   ├── FAQ.tsx
│   │   ├── GridStorageCalculator.tsx
│   │   ├── Hero.tsx
│   │   ├── HowItWorks.tsx
│   │   ├── ListingsGrid.tsx
│   │   ├── Logo.tsx
│   │   ├── MarketplaceSwitcher.tsx
│   │   ├── MessageProviderDialog.tsx
│   │   ├── ReserveCapacityDialog.tsx
│   │   ├── RevenueCalculator.tsx
│   │   ├── SellerLogo.tsx
│   │   ├── SiteFooter.tsx
│   │   ├── SiteHeader.tsx
│   │   └── SmardLoadChart.tsx
│   ├── lib/
│   │   └── theme.tsx            # Light/dark theme provider + toggle hook
│   ├── routes/                  # File-based routes (see below)
│   ├── styles.css               # Tailwind v4 entry + design tokens
│   ├── router.tsx               # Router bootstrap
│   └── routeTree.gen.ts         # Auto-generated, do not edit
├── components.json              # shadcn/ui config
├── vite.config.ts
├── tsconfig.json
└── package.json
```

## Routes

File-based routing under `src/routes/`. Filenames map to URLs (dots become slashes).

| File | URL | Purpose |
|------|-----|---------|
| `index.tsx` | `/` | Landing page: hero, how it works, about, FAQ |
| `login.tsx` | `/login` | Authentication |
| `get-started.tsx` | `/get-started` | Onboarding entry |
| `assessment-plan.tsx` | `/assessment-plan` | Readiness assessment for new fleets |
| `dashboard.tsx` | `/dashboard` | Fleet operator dashboard (energy + earnings) |
| `grid.tsx` | `/grid` | Grid storage calculator and overview |
| `smart-meters.tsx` | `/smart-meters` | Smart meter telemetry |
| `listings.index.tsx` | `/listings` | Marketplace listings grid |
| `listings.$id.tsx` | `/listings/$id` | Listing detail (message provider, reserve capacity, book appointment) |
| `__root.tsx` | — | Root layout: header, footer, theme provider, animated background |
| `api/*` | `/api/*` | Server routes (TanStack Start handlers) |

## Components

- **`SiteHeader`** — top navigation with marketplace switcher, login link, and the light/dark theme toggle.
- **`SiteFooter`** — global footer.
- **`Hero`** — landing hero block with primary CTA.
- **`HowItWorks`** — three-step explainer of the V2G flow.
- **`About`** — company / mission block.
- **`FAQ`** — accordion FAQ covering product, pricing, onboarding, hardware, and minimum fleet size.
- **`AnimatedBackground`** — Framer Motion SVG background (energy flow, lines, pulses). Variants are chosen per page.
- **`EnergyDashboard`** + **`SmardLoadChart`** — dashboard widgets for live energy and tariff visualisation.
- **`GridStorageCalculator`** / **`RevenueCalculator`** — interactive calculators used in marketing and onboarding.
- **`ListingsGrid`** — marketplace listings list with seller branding (`SellerLogo`).
- **`MessageProviderDialog`**, **`ReserveCapacityDialog`**, **`BookAppointmentDialog`** — modal flows on listing detail pages.
- **`Logo`** — brand mark (green theme color).
- **`ui/*`** — shadcn/ui primitives (Button, Dialog, Accordion, Tabs, etc.).

## Design System & Theming

All visual tokens live in `src/styles.css` using `oklch` color values. The theme is green-accented with a polished, professional dark mode.

- Use semantic Tailwind classes (`bg-background`, `text-foreground`, `bg-primary`, `text-muted-foreground`, etc.). Do not hardcode colors in components.
- Light/dark mode is provided by `src/lib/theme.tsx` (`ThemeProvider` + `useTheme`). The header includes a toggle.
- Primary brand color: green (`--primary`) with matching `--primary-foreground`, gradients (`--gradient-primary`) and glow shadows (`--shadow-glow`).
- Dark mode uses a neutral slate base to keep the UI from feeling overly green while keeping green as the accent.

## Animations

Framer Motion powers:

- The shared `AnimatedBackground` (energy flow lines, pulses) rendered behind page content. Stroke opacity and weight are tuned to sit *below* text contrast.
- The FAQ accordion expand/collapse via `AnimatePresence`.
- Hero and section reveal animations.

## Getting Started

### Prerequisites

- [Bun](https://bun.sh) (recommended) or Node.js 20+

### Install

```bash
bun install
```

### Run the dev server

```bash
bun run dev
```

The app will be available at `http://localhost:5173` (or the port Vite reports).

### Production build

```bash
bun run build
bun run preview
```

## Available Scripts

| Script | Description |
|--------|-------------|
| `bun run dev` | Start the Vite dev server with HMR |
| `bun run build` | Production build |
| `bun run build:dev` | Build in development mode (useful for debugging SSR) |
| `bun run preview` | Preview the production build locally |
| `bun run lint` | Run ESLint |
| `bun run format` | Format the codebase with Prettier |

## Environment Variables

The app uses TanStack Start's split between browser-safe and server-only env:

- **Browser/build-time** — prefix with `VITE_` and access via `import.meta.env.VITE_*`. Safe to ship to the client (URLs, publishable keys).
- **Server/runtime** — access via `process.env.*` inside `.handler()` of a server function or inside a server route. Never reference `process.env` at module scope in shared files.

If Lovable Cloud is enabled later, the standard Supabase env vars become available automatically (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, and server-only `SUPABASE_SERVICE_ROLE_KEY`).

## Deployment

The project targets edge runtimes (Cloudflare Workers compatible) out of the box. Publish through Lovable to get a stable URL:

- Preview: `project--<project-id>-dev.lovable.app`
- Production: `project--<project-id>.lovable.app`

## Contributing

1. Create a branch from `main`.
2. Make focused, semantic-token-respecting changes (no hardcoded colors).
3. Run `bun run lint` and `bun run build` before opening a PR.
4. Keep route metadata (`head()`) accurate for any new shareable page.

## License

Proprietary — all rights reserved unless otherwise noted.
