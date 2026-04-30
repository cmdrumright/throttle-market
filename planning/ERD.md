# ThrottleMarket — Entity Relationship Diagram

```mermaid
erDiagram
    User {
        int id PK
        string email
        string password_hash
        string display_name
        string avatar_url
        enum role "member | admin"
        datetime created_at
    }

    Status {
        int id PK
        string name "active | pending_viewing | sold"
    }

    Listing {
        int id PK
        int seller_id FK
        int status_id FK
        string make
        string model
        int year
        int mileage
        decimal price
        string bike_type
        string color
        string color_custom
        enum condition "excellent | good | fair | poor"
        text description
        float location_lat
        float location_lng
        string location_label
        datetime created_at
        datetime updated_at
    }

    Photo {
        int id PK
        string file_path
        int order
        datetime uploaded_at
    }

    ListingPhoto {
        int listing_id FK
        int photo_id FK
    }

    SavedListing {
        int user_id FK
        int listing_id FK
    }

    User ||--o{ Listing : "sells"
    Status ||--o{ Listing : "applied to"
    Listing ||--o{ ListingPhoto : ""
    Photo ||--o{ ListingPhoto : ""
    User ||--o{ SavedListing : "saves"
    Listing ||--o{ SavedListing : "saved by"
```

## Notes

- **Status** is a seeded lookup table with three rows: `active`, `pending_viewing`, `sold`.
- **color** holds a value from the standard color set. **color_custom** is an optional free-text field for custom paint — only used when color is set to `Custom`.
- **ListingPhoto** is a join table. `order` on Photo controls display order within a listing.
- **SavedListing** is a join table representing a buyer's saved/favorited listings.
- `bike_type` values: Sport, Cruiser, Touring, Adventure, Dual-sport, Dirt/Off-road, Naked/Standard, Scooter.
- `condition` values: Excellent, Good, Fair, Poor.
