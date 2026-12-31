# AloBisim Storefront (React 19 + TypeScript + Vite + Tailwind CSS 4)

Customer-facing e-commerce storefront for **AloBisim** wireless communications and RF equipment, evolved directly from `alobisim-frontend` and integrated with the `AloBisim.Api` (.NET 10) backend contract.

## Requirements

- Node.js 20.19+

## Setup & Scripts

```bash
cp .env.example .env
npm install
npm run dev      # Local development server
npm run build    # Production build into dist/
npm run preview  # Preview production build
```

TypeScript check:

```bash
npx tsc --noEmit
```

## Environment Configuration (`.env.example`)

```env
VITE_API_BASE_URL=
VITE_ENABLE_CATALOG_API=false
VITE_ENABLE_ORDERS_API=false
```

- `VITE_API_BASE_URL`: Base URL of the running `AloBisim.Api` instance (e.g. `https://localhost:7001`), without a trailing slash.
- `VITE_ENABLE_CATALOG_API`: Set to `true` when `AloBisim.Api` exposes `/api/v1/Products`.
- `VITE_ENABLE_ORDERS_API`: Set to `true` when `AloBisim.Api` exposes `/api/v1/Orders` and `/api/v1/Inquiries`.

## Backend Integration Status (`AloBisim.Api` v1)

Based on direct inspection of `AloBisim.Api`:

### Implemented & Integrated
- `GET /api/v1/Auth/config` — Dynamic login capabilities & OTP length
- `GET /api/v1/Auth/captcha` — Local PNG numerical captcha challenge
- `POST /api/v1/Auth/otp/request` & `POST /api/v1/Auth/otp/verify` — Mobile OTP login
- `POST /api/v1/Auth/login`, `POST /api/v1/Auth/login/verify`, `POST /api/v1/Auth/login/resend` — Username/Password + optional 2FA OTP challenge
- `POST /api/v1/Auth/refresh` — Single-flight rotating refresh token renewal
- `GET /api/v1/Auth/me` — Authenticated user profile & roles
- `GET /api/v1/Auth/sessions`, `DELETE /api/v1/Auth/sessions/{id}`, `POST /api/v1/Auth/logout`, `POST /api/v1/Auth/logout-all` — Active device/session management

### Pending Backend Controllers (Not Yet Implemented in `AloBisim.Api`)
The current `AloBisim.Api` repository contains Auth, Users (admin), Roles, Groups, Menus, Codes, and AuditLogs controllers, and does **not** yet expose:
- Public Catalog endpoints (`/api/v1/Products`, Categories, Brands, Reviews, Blog) — the storefront uses local presentation assets (`src/data/store-data.json`, `src/data/catalog.ts`, `src/data/heroSlides.ts`) as a graceful non-transactional fallback until `VITE_ENABLE_CATALOG_API=true`.
- Customer Checkout / Orders / Payment Gateway / Inquiry endpoints (`/api/v1/Orders`, `/api/v1/Payments`, `/api/v1/Inquiries`) — the storefront **never** simulates payments or fabricates order confirmations; it surfaces the exact backend requirement until those endpoints are added and `VITE_ENABLE_ORDERS_API=true` is enabled.

## Localization & Themes

- Languages: Persian (`fa`, default RTL), Arabic (`ar`, RTL), English (`en`, LTR)
- Themes: Dark (`Tactical RF Obsidian`) and Light (`Precision Lab Daylight`) with persisted preference
