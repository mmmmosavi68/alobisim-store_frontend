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
VITE_API_BASE_URL=http://localhost:5159
VITE_ENABLE_CATALOG_API=true
VITE_ENABLE_ORDERS_API=false
```

- `VITE_API_BASE_URL`: Base URL of the running `AloBisim.Api` instance (e.g. `https://localhost:7001`), without a trailing slash.
- `VITE_ENABLE_CATALOG_API`: Legacy flag retained for compatibility; the storefront now attempts the public `/api/v1/Products` endpoint automatically and falls back to the bundled catalog only when the API is unavailable.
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

### Backend Integration Status (`AloBisim.Api` v1)
- Public catalog: `GET /api/v1/Products`, `GET /api/v1/Categories`, `GET /api/v1/Brands`, and `GET /api/v1/Storefront/home` are used by the storefront. Product records, inventory and canonical Rial prices are read from the database; the `StoreCatalog.json` seed provides the initial catalog and fa/en/ar text. Bundled assets are retained only as an offline fallback.
- Admin catalog operations are exposed by `/api/v1/admin/products`, `/categories`, `/brands`, `/orders`, `/inventory`, and `/store-settings` and are consumed by the administration frontend.
- Checkout/payment remains a separate workflow: the backend requires customer address, shipping method and payment flow. The current storefront's legacy quick-checkout payload is not compatible with that contract, so `VITE_ENABLE_ORDERS_API` remains `false` and no fake order/payment success is shown.

## Localization & Themes

- Languages: Persian (`fa`, default RTL), Arabic (`ar`, RTL), English (`en`, LTR)
- Themes: Dark (`Tactical RF Obsidian`) and Light (`Precision Lab Daylight`) with persisted preference
