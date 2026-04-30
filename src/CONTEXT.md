# src — ThrottleMarket

## Projects

| Directory | Stack | Purpose |
|---|---|---|
| `throttle-market-api/` | Django 4.2 + DRF + SimpleJWT | REST API backend |
| `throttle-market-client/` | Next.js 14 (App Router) + Tailwind | Frontend |

---

## API (`throttle-market-api/`)

### Setup

```bash
cd src/throttle-market-api
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env        # fill in SECRET_KEY
python manage.py makemigrations users listings
python manage.py migrate
python manage.py runserver
```

### Apps

- **users** — Custom `User` model (email-based auth), register/login/logout/me views
- **listings** — `Listing`, `Photo`, `ListingPhoto`, `SavedListing` models + all CRUD

### Key endpoints

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register/` | Register + get tokens |
| POST | `/api/auth/login/` | Login (returns JWT pair) |
| POST | `/api/auth/logout/` | Blacklist refresh token |
| GET | `/api/auth/me/` | Current user |
| GET/POST | `/api/listings/` | Browse (filterable) / create listing |
| GET | `/api/listings/map/` | Minimal pin data for map view |
| GET/PATCH/DELETE | `/api/listings/{id}/` | Retrieve / update / delete |
| PATCH | `/api/listings/{id}/status/` | Change listing status |
| POST | `/api/listings/{id}/photos/` | Upload photos (multipart) |
| DELETE | `/api/photos/{id}/` | Delete a photo |
| GET/POST | `/api/saved/` | List / save a listing |
| DELETE | `/api/saved/{listing_id}/` | Unsave a listing |

### Listing filters (query params)

`make`, `model`, `year_min`, `year_max`, `price_min`, `price_max`,
`mileage_min`, `mileage_max`, `bike_type`, `color`, `condition`, `status`, `seller`

---

## Client (`throttle-market-client/`)

### Setup

```bash
cd src/throttle-market-client
cp .env.local.example .env.local
npm install
npm run dev
```

### Routes

| Route | Page |
|-------|------|
| `/` | Redirects to `/map` |
| `/login` | Login |
| `/register` | Register |
| `/map` | Map view (Leaflet, all active/pending pins) |
| `/listings` | List/browse view with filter panel |
| `/listings/new` | Create listing form |
| `/listings/[id]` | Listing detail |
| `/listings/[id]/edit` | Edit listing form |
| `/saved` | Saved listings |

### Key files

- `lib/api.ts` — All API calls + JWT token management
- `lib/auth.ts` — Client-side auth guards
- `types/index.ts` — Shared TypeScript types + constants (BIKE_TYPES, COLORS, etc.)
- `components/MapView.tsx` — Leaflet map (dynamic import, SSR disabled)
