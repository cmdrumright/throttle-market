from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.db import connection

from listings.models import Listing, SavedListing

User = get_user_model()

USERS = [
    {
        "email": "ridermike@example.com",
        "display_name": "RiderMike",
        "password": "password123",
        "role": "member",
    },
    {
        "email": "sarahrides@example.com",
        "display_name": "SarahRides",
        "password": "password123",
        "role": "member",
    },
    {
        "email": "admin@example.com",
        "display_name": "Admin",
        "password": "password123",
        "role": "admin",
        "is_staff": True,
        "is_superuser": True,
    },
]

LISTINGS = [
    {
        "seller_email": "ridermike@example.com",
        "status": "active",
        "make": "Honda",
        "model": "CB500F",
        "year": 2019,
        "mileage": 11400,
        "price": "4200.00",
        "bike_type": "naked",
        "color": "black",
        "condition": "good",
        "description": "Well maintained CB500F, garage kept. New tires in 2024. Comes with tank bag and helmet lock. Great city bike.",
        "location_lat": 36.1627,
        "location_lng": -86.7816,
        "location_label": "Nashville, TN",
    },
    {
        "seller_email": "ridermike@example.com",
        "status": "pending_viewing",
        "make": "Kawasaki",
        "model": "Z650",
        "year": 2021,
        "mileage": 5200,
        "price": "6800.00",
        "bike_type": "naked",
        "color": "green",
        "condition": "excellent",
        "description": "Low miles, always garaged. First owner. Comes with OEM accessories.",
        "location_lat": 36.5298,
        "location_lng": -87.3595,
        "location_label": "Clarksville, TN",
    },
    {
        "seller_email": "sarahrides@example.com",
        "status": "active",
        "make": "Harley-Davidson",
        "model": "Iron 883",
        "year": 2017,
        "mileage": 8700,
        "price": "9500.00",
        "bike_type": "cruiser",
        "color": "black",
        "condition": "good",
        "description": "Classic Iron 883 in great shape. Stage 1 exhaust, custom mirrors. Some light scratches on left lower fairing.",
        "location_lat": 36.8656,
        "location_lng": -87.4886,
        "location_label": "Hopkinsville, KY",
    },
    {
        "seller_email": "sarahrides@example.com",
        "status": "active",
        "make": "Yamaha",
        "model": "MT-07",
        "year": 2022,
        "mileage": 3100,
        "price": "7900.00",
        "bike_type": "naked",
        "color": "grey",
        "condition": "excellent",
        "description": "Barely broken in. Selling because I upgraded to an MT-09. All stock.",
        "location_lat": 35.9606,
        "location_lng": -83.9207,
        "location_label": "Knoxville, TN",
    },
    {
        "seller_email": "ridermike@example.com",
        "status": "active",
        "make": "Suzuki",
        "model": "V-Strom 650",
        "year": 2018,
        "mileage": 22000,
        "price": "5500.00",
        "bike_type": "adventure",
        "color": "orange",
        "condition": "good",
        "description": "Reliable adventure tourer. Luggage panniers included. Highway bars, hand guards installed.",
        "location_lat": 35.1495,
        "location_lng": -90.0490,
        "location_label": "Memphis, TN",
    },
    {
        "seller_email": "sarahrides@example.com",
        "status": "active",
        "make": "Royal Enfield",
        "model": "Meteor 350",
        "year": 2023,
        "mileage": 1800,
        "price": "4400.00",
        "bike_type": "cruiser",
        "color": "red",
        "condition": "excellent",
        "description": "Brand new essentially. Bought for a trip, now relocating abroad. Tripper navigation pod included.",
        "location_lat": 36.1627,
        "location_lng": -86.6,
        "location_label": "Hermitage, TN",
    },
    {
        "seller_email": "ridermike@example.com",
        "status": "sold",
        "make": "KTM",
        "model": "Duke 390",
        "year": 2020,
        "mileage": 14500,
        "price": "4000.00",
        "bike_type": "naked",
        "color": "orange",
        "condition": "fair",
        "description": "Sold as-is. Some cosmetic damage from a low-speed tip-over. Mechanically sound.",
        "location_lat": 36.2,
        "location_lng": -86.9,
        "location_label": "Bellevue, TN",
    },
]

# (saver_email, listing index)
SAVED = [
    ("sarahrides@example.com", 0),
    ("sarahrides@example.com", 4),
    ("ridermike@example.com", 3),
]


class Command(BaseCommand):
    help = "Wipe all app data and reload seed fixtures"

    def handle(self, *args, **options):
        self.stdout.write("Wiping existing data…")
        SavedListing.objects.all().delete()
        Listing.objects.all().delete()
        User.objects.all().delete()

        self.stdout.write("Creating users…")
        user_map: dict[str, User] = {}
        for u in USERS:
            extra = {k: v for k, v in u.items() if k not in ("email", "display_name", "password", "role")}
            user = User.objects.create_user(
                username=u["email"],
                email=u["email"],
                display_name=u["display_name"],
                password=u["password"],
                role=u["role"],
                **extra,
            )
            user_map[u["email"]] = user
            self.stdout.write(f"  {user.display_name} ({user.email})")

        self.stdout.write("Creating listings…")
        listing_objs: list[Listing] = []
        for l in LISTINGS:
            seller = user_map[l.pop("seller_email")]
            listing = Listing.objects.create(seller=seller, **l)
            listing_objs.append(listing)
            self.stdout.write(f"  {listing}")

        self.stdout.write("Creating saved listings…")
        for saver_email, idx in SAVED:
            SavedListing.objects.create(
                user=user_map[saver_email], listing=listing_objs[idx]
            )

        self.stdout.write(self.style.SUCCESS("\nSeed complete."))
        self.stdout.write("  Users: ridermike@example.com / sarahrides@example.com / admin@example.com")
        self.stdout.write("  Password: password123")
