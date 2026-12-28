# `gym-saas-frontend` — IRON HOUSE FITNESS

Frontend application for a commercial-grade **Gym Management SaaS** platform built with **Next.js 16 (App Router)**, **React 19**, **TypeScript (strict)**, and **Tailwind CSS v4**.

This document serves as both a developer reference and an **AI onboarding map** so any engineer or AI agent can immediately understand what has been built, where every module lives, and how to extend it cleanly.

---

## 1. Current Implementation Overview

The frontend currently delivers three integrated experiences backed by typed mock data and an in-memory demo auth layer:

1. **Public Gym Website (`/`)** — Editorial fitness landing page for **IRON HOUSE FITNESS** with interactive hero carousel, animated statistics, facilities showcase, filterable bento gallery + lightbox, trainer profiles, membership pricing, member review carousel, configurable Google Maps location, and demo contact/newsletter forms.
2. **Centralized Login (`/login`)** — Split-screen login experience with Zod + React Hook Form validation and a 4-role **Demo Role Selector** (`USER`, `MEMBER`, `TRAINER`, `ADMIN`) for inspecting each portal.
3. **Four Role-Based Dashboards (`src/app/(portals)/`)** — Shared responsive `DashboardShell` with role-specific navigation, breadcrumbs, notifications, theme toggle (light/dark charcoal), and distinct role workspaces:
   - `/user/dashboard` — Prospective member portal
   - `/member/dashboard` — Active member portal
   - `/trainer/dashboard` — Coach portal
   - `/admin/dashboard` — Club administrator portal (`/dashboard` redirects here)

> **Important:** This repository is **frontend-only**. The separate Express + TypeScript backend is not connected yet; all forms, check-ins, and auth are clearly marked frontend demos.

---

## 2. Tech Stack & Key Dependencies

From `package.json`:
- **Framework**: `next@16.5.3` (App Router, Turbopack, `cacheComponents: true`, `partialPrefetching: true`)
- **UI & Styling**: `react@19.3.1`, `tailwindcss@4.3.3`, `@tailwindcss/turbopack`, `tw-animate-css`, `class-variance-authority`, `clsx`, `tailwind-merge`
- **Primitives & Icons**: `@radix-ui/react-dialog`, `@radix-ui/react-dropdown-menu`, `@radix-ui/react-tooltip`, `@radix-ui/react-slot`, `lucide-react`
- **Forms & Validation**: `react-hook-form`, `@hookform/resolvers`, `zod`
- **Data & State**: `@tanstack/react-query`, `zustand` (used solely for sidebar collapse/mobile drawer UI state)
- **Charts**: `recharts`

---

## 3. Route Map

| Route | Source File | Purpose |
| :--- | :--- | :--- |
| `/` | `src/app/(public)/page.tsx` | Public **IRON HOUSE FITNESS** landing website |
| `/login` | `src/app/(auth)/login/page.tsx` | Centralized login + 4-role demo selector |
| `/user/dashboard` | `src/app/(portals)/user/dashboard/page.tsx` | Prospective member overview, plans, demo join request |
| `/member/dashboard` | `src/app/(portals)/member/dashboard/page.tsx` | Membership status, payments, trainer, demo check-in |
| `/trainer/dashboard` | `src/app/(portals)/trainer/dashboard/page.tsx` | Coaching KPIs, session schedule tabs, roster, payouts |
| `/admin/dashboard` | `src/app/(portals)/admin/dashboard/page.tsx` | 8 KPIs, Revenue/Attendance charts, tables, activity feed |
| `/dashboard` | `src/app/dashboard/page.tsx` | Redirects to `/admin/dashboard` |

---

## 4. Folder Structure

```text
src/
├── app/
│   ├── (auth)/login/page.tsx
│   ├── (portals)/
│   │   ├── admin/{layout.tsx, dashboard/page.tsx}
│   │   ├── member/{layout.tsx, dashboard/page.tsx}
│   │   ├── trainer/{layout.tsx, dashboard/page.tsx}
│   │   └── user/{layout.tsx, dashboard/page.tsx}
│   ├── (public)/page.tsx
│   ├── dashboard/{layout.tsx, page.tsx}
│   ├── globals.css
│   └── layout.tsx
├── components/
│   ├── layout/                    # Shared role-aware dashboard shell
│   │   ├── breadcrumbs.tsx
│   │   ├── dashboard-header.tsx
│   │   ├── dashboard-shell.tsx
│   │   ├── dashboard-sidebar.tsx
│   │   ├── notification-dropdown.tsx
│   │   ├── sidebar-navigation.tsx
│   │   ├── user-dropdown.tsx
│   │   └── index.ts
│   ├── providers/
│   │   └── app-providers.tsx      # Theme (useSyncExternalStore), QueryClientProvider, AuthProvider, TooltipProvider
│   ├── shared/                    # Reusable UI building blocks
│   │   ├── confirm-dialog.tsx
│   │   ├── data-table.tsx
│   │   ├── date-range-picker.tsx
│   │   ├── empty-state.tsx
│   │   ├── error-state.tsx
│   │   ├── form-field.tsx
│   │   ├── loading-state.tsx
│   │   ├── page-header.tsx
│   │   ├── search-input.tsx
│   │   ├── stat-card.tsx
│   │   ├── status-badge.tsx
│   │   └── index.ts
│   └── ui/                        # shadcn/ui-style Radix primitives
│       ├── avatar.tsx, badge.tsx, button.tsx, card.tsx, dialog.tsx,
│       ├── dropdown-menu.tsx, input.tsx, label.tsx, separator.tsx,
│       └── skeleton.tsx, table.tsx, tooltip.tsx
├── config/
│   ├── navigation.ts              # Role-specific NavGroup[] + ROLE_NAVIGATION_MAP
│   └── site.ts                    # Centralized brand name, tagline, contact & hours
├── features/
│   ├── auth/
│   │   ├── components/login-form.tsx
│   │   ├── hooks/use-auth.tsx
│   │   ├── services/auth-service.ts
│   │   └── types/index.ts         # loginFormSchema (Zod)
│   ├── dashboard/                 # Admin overview widgets
│   │   ├── components/{attendance-chart,expiring-memberships-card,overview-stats,recent-activity-card,recent-payments-card,recent-registrations-card,revenue-chart}.tsx
│   │   └── data/mock-dashboard.ts
│   ├── portals/                   # Role-specific interactive portal sections
│   │   ├── member/attendance-checkin-section.tsx
│   │   ├── trainer/schedule-section.tsx
│   │   └── user/join-request-section.tsx
│   └── public-website/            # Public landing page modules
│       ├── components/
│       │   ├── about/about-section.tsx
│       │   ├── contact/contact-section.tsx
│       │   ├── facilities/facilities-section.tsx
│       │   ├── footer/public-footer.tsx
│       │   ├── gallery/{GalleryFilters,GalleryGrid,GalleryLightbox,GymGallery}.tsx
│       │   ├── hero-carousel/hero-carousel.tsx
│       │   ├── location/location-section.tsx
│       │   ├── navbar/public-navbar.tsx
│       │   ├── pricing/pricing-section.tsx
│       │   ├── statistics/{animated-counter,animated-stats-section}.tsx
│       │   └── trainers/trainers-section.tsx
│       ├── config/gym-config.ts   # Configurable map coordinates & embed URL
│       ├── data/{gallery-data,hero-slides,stats,testimonials-service}.ts
│       └── types/gallery.ts
├── hooks/
│   └── use-sidebar-store.ts       # Zustand sidebar collapse & mobile drawer state
├── lib/
│   ├── auth/{auth-client.ts, auth-config.ts, role-routing.ts}
│   ├── api-client.ts              # Fetch wrapper targeting NEXT_PUBLIC_API_URL
│   ├── constants.ts               # APP_CONFIG and ROUTES
│   └── utils.ts                   # cn, formatCurrency, formatDate, formatDateTime, etc.
├── mocks/                         # Centralized typed mock datasets
│   ├── attendance.ts, dashboard.ts, facilities.ts, members.ts,
│   └── membership-plans.ts, testimonials.ts, trainer-portal.ts, trainers.ts
└── types/
    ├── auth.ts                    # UserRole, AuthenticatedUser, DemoAccountPreset
    ├── dashboard.ts
    └── index.ts
```

---

## 5. Design System & Typography

- **Fonts** (`src/app/layout.tsx` + `src/app/globals.css`):
  - `--font-heading`: **Oswald** (500, 600, 700) for high-impact display headlines (`font-heading`, `clamp()` sizing).
  - `--font-body`: **Manrope** (400, 500, 600, 700) for body copy, navigation, and dashboard UI.
  - `--font-mono`: **Geist Mono** for tabular IDs, counters, and invoice numbers.
- **Colors & Tenant Tokens** (`src/app/globals.css`):
  - Light (`:root`) and Dark Charcoal (`.dark`) themes with `--brand-primary`, `--brand-accent` (`#f97316` orange accent), and semantic status tokens.
  - Public landing page uses a dark editorial charcoal palette (`bg-zinc-950`) with `rounded-xl` media/card containers, `rounded-lg` buttons/inputs, and `rounded-md` badges.
- **Images**:
  - `next.config.ts` allows `images.unsplash.com` in `images.remotePatterns`.

---

## 6. Auth, Demo Boundaries & Backend Preparation

- **Role Mapping**: `UserRole = "USER" | "MEMBER" | "TRAINER" | "ADMIN"` mapped in `src/lib/auth/role-routing.ts` (`ROLE_DASHBOARD_ROUTES`).
- **Demo Auth**: `AuthProvider` (`src/features/auth/hooks/use-auth.tsx`) stores an in-memory demo session only—no `localStorage` auth proof or real session cookies yet.
- **API Client**: `src/lib/api-client.ts` exposes `apiClient.{get,post,put,patch,delete}` reading `NEXT_PUBLIC_API_URL` (default `http://localhost:4000`) with `credentials: "include"` and optional `X-Tenant-ID` header.
- **Mock-to-API Swap**: UI components consume typed data from `src/mocks/` and `src/features/public-website/data/` (e.g. `getPublicMemberReviews()`), ready to be replaced with TanStack Query hooks calling `apiClient`.

---

## 7. Environment Variables

Create `.env` (see `.env.example`):

```env
# Express + TypeScript backend base URL
NEXT_PUBLIC_API_URL=http://localhost:4000

# Optional: override the default Google Maps iframe embed URL
# NEXT_PUBLIC_GOOGLE_MAPS_EMBED_URL=https://maps.google.com/maps?q=23.8103,90.4125&z=15&output=embed
```

---

## 8. Commands & Quality Rules

```bash
npm run dev       # Start development server (http://localhost:3000)
npx tsc --noEmit  # Strict TypeScript check
npm run lint      # ESLint (includes React 19 hooks rules)
npm run build     # Production build (Turbopack + Cache Components)
npm run start     # Start production server
```

### Important Engineering Notes for Future Changes

1. **RSC Serialization**: Never pass functions (such as Lucide icons inside `NavGroup[]`) from Server Components to Client Components—pass `role: UserRole` and resolve `ROLE_NAVIGATION_MAP[role]` inside Client Components.
2. **Cache Components (`cacheComponents: true`)**: Avoid calling `Date.now()` or `new Date()` in prerendered Server Components; use deterministic date strings or Client Components.
3. **React 19 ESLint (`react-hooks/set-state-in-effect`)**: Avoid synchronous `setState` inside `useEffect`; use `useSyncExternalStore` or async callbacks.
