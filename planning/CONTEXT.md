# enchanting-elk — ThrottleMarket

## Overview

A marketplace app where users can list and sell their used motorcycles to interested buyers.

## Problem

Selling a used motorcycle is fragmented — owners resort to generic classifieds (Craigslist, Facebook Marketplace) that aren't tailored to the motorcycle community. Buyers have no structured way to filter by make, model, year, mileage, or type.

## Target Users

- **Sellers:** Motorcycle owners looking to offload a bike quickly and to the right audience
- **Buyers:** Riders searching for used motorcycles with relevant filters and trusted listings

## Core Features

- Listing creation with photos, price, mileage, make/model/year, color, condition, and location
- Browse/search with filters (make, model, year range, price range, mileage, bike type, color)
- Buyer/seller messaging
- User profiles with listing history and ratings
- Save/favorite listings
- Location-based search

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | Next.js (App Router), Tailwind CSS |
| Map | Leaflet.js (OpenStreetMap tiles) |
| Backend API | Django + Django REST Framework |
| Database | SQLite (dev/MVP), migratable to Postgres |
| Auth | Django auth + SimpleJWT |
| Image storage | Local disk (dev), S3-compatible (prod) |
| Deployment | TBD |

## Auth

- Email + password registration
- No email verification or password reset (MVP)
- Site is fully gated — login required to browse, post, or save listings

## Listing Status

Seller manually controls status throughout the lifecycle:

| Status | Meaning |
|---|---|
| `active` | Listed and available |
| `pending_viewing` | Someone is scheduled to come look at the bike |
| `sold` | Bike has been sold, listing is closed |

- `active` and `pending_viewing` listings appear in search and on the map
- `sold` listings are hidden from browse/map but accessible via direct link

## Location

- Map-based: seller drops a pin on a Leaflet map when creating a listing
- Map centered on user's area by default (no hard city boundary)
- Buyers can browse all listings on a map view or filter by proximity

## Scope

- Pure listings marketplace — no payment or transaction handling
- No in-app messaging (MVP)
- No ratings or reviews — seller signals completion by marking status as `sold`
- Private sellers only (no dealers)
- Web only, mobile-responsive

## Monetization

- None for now

## Notes

- Motorcycle-specific data (makes, models, years, colors) should be pre-populated for structured listings
- Color options: standard set (Black, White, Red, Blue, Orange, Yellow, Green, Silver, Grey, Brown) plus custom free-text for custom paint
- Consider VIN lookup for auto-filling bike details
- Mobile-friendly responsive web UI (many riders browse on phone)
