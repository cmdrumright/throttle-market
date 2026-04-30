# ThrottleMarket — User Stories

## Auth

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| A-1 | As a visitor, I want to register with my email and password, so that I can access the site. | Form accepts display name, email, and password. Duplicate email shows an error. On success, user is logged in and redirected to the map. |
| A-2 | As a registered user, I want to log in with my email and password, so that I can access my account. | Valid credentials redirect to the map. Invalid credentials show an inline error. |
| A-3 | As a logged-in user, I want to log out, so that my session ends on shared devices. | Clicking log out clears the session and redirects to the login page. |
| A-4 | As a visitor who is not logged in, I want to be redirected to the login page, so that I know an account is required. | All routes except `/login` and `/register` redirect unauthenticated users to login. |

---

## Browsing & Map

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| B-1 | As a logged-in user, I want to see a map with pins for all active and pending listings, so that I can browse bikes near me visually. | Map loads with pins for all `active` and `pending_viewing` listings. `sold` listings are not shown. |
| B-2 | As a logged-in user, I want active and pending pins to look different, so that I can see which bikes are still fully available. | Active and pending_viewing pins use distinct colors or icons. A legend is visible on the map. |
| B-3 | As a logged-in user, I want to click a map pin and see a preview card, so that I can quickly evaluate a listing without leaving the map. | Clicking a pin shows a card with the primary photo, year/make/model, price, mileage, and a "View Listing" link. |
| B-4 | As a logged-in user, I want to browse listings in a list/grid view, so that I can scan many listings at once. | A list view shows listings sorted by most recent. Each card shows primary photo, year/make/model, price, mileage, bike type, and status badge. |
| B-5 | As a logged-in user, I want to filter listings by make, model, year range, price range, mileage, bike type, and color, so that I can narrow results to bikes I care about. | Filter panel applies selected criteria to both map pins and list view simultaneously. |

---

## Listings

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| L-1 | As a logged-in user, I want to create a listing for my motorcycle, so that buyers can find and contact me. | Form accepts make, model, year, mileage, price, bike type, color, condition, description, up to 8 photos, and a map pin for location. Submitted listing appears on map and list. |
| L-2 | As a seller, I want to edit my listing, so that I can update details or price. | Seller can edit all fields. Changes are saved and reflected immediately. Non-owners cannot edit. |
| L-3 | As a seller, I want to delete my listing, so that I can remove it if I no longer want it listed. | Seller can delete their listing. It is removed from the map and list. A confirmation prompt is shown before deletion. |
| L-4 | As a logged-in user, I want to view a full listing page, so that I can see all photos, specs, and contact the seller. | Listing page shows all photos (gallery), all fields, seller display name, status badge, and map pin. |
| L-5 | As a logged-in user, I want to drop a pin on the map when creating a listing, so that buyers know the approximate location of the bike. | Map picker embedded in the listing form. Clicking sets the pin. Coordinates and a location label are saved. |

---

## Status Updates

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| S-1 | As a seller, I want to mark my listing as pending viewing, so that interested buyers know someone is already coming to look. | Seller can change status to `pending_viewing` from the listing page. Status badge updates immediately. |
| S-2 | As a seller, I want to mark my listing as sold, so that it is removed from active browse and the map. | Setting status to `sold` hides the listing from map and default list view. It remains accessible via direct link. |
| S-3 | As a seller, I want to reactivate a pending or sold listing, so that I can relist it if a deal falls through. | Seller can change status back to `active` from `pending_viewing` or `sold`. Listing reappears on map and list. |

---

## Saved Listings

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| SV-1 | As a buyer, I want to save a listing, so that I can find it again easily later. | Any logged-in user can save a listing via a bookmark/heart button. Saved state persists across sessions. |
| SV-2 | As a buyer, I want to view all my saved listings in one place, so that I can compare bikes I'm interested in. | A "Saved" page lists all listings the user has saved, including their current status. |
| SV-3 | As a buyer, I want to unsave a listing, so that I can remove bikes I'm no longer interested in. | Clicking the saved button again removes it. The listing disappears from the Saved page. |

---

## Admin

| ID | Story | Acceptance Criteria |
|----|-------|---------------------|
| AD-1 | As an admin, I want to delete any listing, so that I can remove spam or inappropriate content. | Admin sees a delete option on all listings regardless of ownership. |
