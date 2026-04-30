This was a test to use Claude to walk through planning and implementing an app with claude-code.

# ThrottleMarket

A motorcycle-specific marketplace where private sellers can list used bikes and buyers can search, filter, and browse listings on an interactive map.

![Python](https://img.shields.io/badge/Python-3776AB?style=flat&logo=python&logoColor=white)
![Django](https://img.shields.io/badge/Django-092E20?style=flat&logo=django&logoColor=white)
![Django REST Framework](https://img.shields.io/badge/DRF-ff1709?style=flat&logo=django&logoColor=white)
![Next.js](https://img.shields.io/badge/Next.js_14-000000?style=flat&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white)
![Leaflet](https://img.shields.io/badge/Leaflet-199900?style=flat&logo=leaflet&logoColor=white)
![SQLite](https://img.shields.io/badge/SQLite-003B57?style=flat&logo=sqlite&logoColor=white)
![JWT](https://img.shields.io/badge/JWT-000000?style=flat&logo=jsonwebtokens&logoColor=white)

---

## Features

- Create listings with photos, price, mileage, make/model/year, bike type, color, condition, and a map pin
- Browse and filter listings by make, model, year range, price range, mileage, type, color, and condition
- Interactive Leaflet map showing all active and pending listings
- Save and manage favorite listings
- Email-based auth with JWT (access + refresh tokens)
- Seller-controlled listing lifecycle: `active` → `pending_viewing` → `sold`

---

## Tech Stack

| Layer         | Technology                                        |
| ------------- | ------------------------------------------------- |
| Frontend      | Next.js 14 (App Router), TypeScript, Tailwind CSS |
| Map           | Leaflet.js (OpenStreetMap tiles)                  |
| Backend API   | Django 4.2 + Django REST Framework                |
| Auth          | SimpleJWT                                         |
| Database      | SQLite (dev/MVP), migratable to Postgres          |
| Image storage | Local disk (dev), S3-compatible (prod)            |

---

## Setup & Running

### Prerequisites

- Python 3.11+
- Node.js 18+

### Quick Start

From `src/`, run both servers in separate terminal windows with:

```bash
./src/dev.sh
```

Or set each up manually:

---

### API (`throttle-market-api`)

```bash
cd src/throttle-market-api

# Create and activate virtual environment
python -m venv .venv
source .venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Open .env and fill in SECRET_KEY

# Run migrations
python manage.py makemigrations users listings
python manage.py migrate

# Start the dev server (http://localhost:8000)
python manage.py runserver
```

### Client (`throttle-market-client`)

```bash
cd src/throttle-market-client

# Configure environment
cp .env.local.example .env.local

# Install dependencies
npm install

# Start the dev server (http://localhost:3000)
npm run dev
```

---

## API Reference

### Auth

| Method | Endpoint              | Description                     |
| ------ | --------------------- | ------------------------------- |
| POST   | `/api/auth/register/` | Register and receive JWT tokens |
| POST   | `/api/auth/login/`    | Login and receive JWT tokens    |
| POST   | `/api/auth/logout/`   | Blacklist refresh token         |
| GET    | `/api/auth/me/`       | Get current user                |

### Listings

| Method               | Endpoint                     | Description                            |
| -------------------- | ---------------------------- | -------------------------------------- |
| GET / POST           | `/api/listings/`             | Browse (filterable) / create a listing |
| GET                  | `/api/listings/map/`         | Minimal pin data for map view          |
| GET / PATCH / DELETE | `/api/listings/{id}/`        | Retrieve / update / delete a listing   |
| PATCH                | `/api/listings/{id}/status/` | Update listing status                  |
| POST                 | `/api/listings/{id}/photos/` | Upload photos (multipart)              |
| DELETE               | `/api/photos/{id}/`          | Delete a photo                         |

### Saved Listings

| Method     | Endpoint                   | Description                          |
| ---------- | -------------------------- | ------------------------------------ |
| GET / POST | `/api/saved/`              | List saved listings / save a listing |
| DELETE     | `/api/saved/{listing_id}/` | Unsave a listing                     |

### Listing Filters (query params)

`make`, `model`, `year_min`, `year_max`, `price_min`, `price_max`, `mileage_min`, `mileage_max`, `bike_type`, `color`, `condition`, `status`, `seller`

---

## Listing Status

| Status            | Meaning              | Visible on map/browse           |
| ----------------- | -------------------- | ------------------------------- |
| `active`          | Listed and available | Yes                             |
| `pending_viewing` | Viewing scheduled    | Yes                             |
| `sold`            | Sold and closed      | No (accessible via direct link) |

---

## Project Structure

```
throttle-watch/
├── planning/         # Specs, ERD, user stories, wireframes
├── src/
│   ├── dev.sh                    # Launch both servers in new terminal windows
│   ├── throttle-market-api/      # Django REST API
│   └── throttle-market-client/   # Next.js frontend
```
