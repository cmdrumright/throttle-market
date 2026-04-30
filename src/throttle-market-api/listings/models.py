from django.conf import settings
from django.db import models


class Photo(models.Model):
    file_path = models.ImageField(upload_to="photos/")
    order = models.PositiveSmallIntegerField(default=0)
    uploaded_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["order"]

    def __str__(self):
        return f"Photo {self.pk} (order={self.order})"


class Listing(models.Model):
    class Status(models.TextChoices):
        ACTIVE = "active", "Active"
        PENDING_VIEWING = "pending_viewing", "Pending Viewing"
        SOLD = "sold", "Sold"

    class BikeType(models.TextChoices):
        SPORT = "sport", "Sport"
        CRUISER = "cruiser", "Cruiser"
        TOURING = "touring", "Touring"
        ADVENTURE = "adventure", "Adventure"
        DUAL_SPORT = "dual_sport", "Dual-sport"
        DIRT = "dirt", "Dirt/Off-road"
        NAKED = "naked", "Naked/Standard"
        SCOOTER = "scooter", "Scooter"

    class Condition(models.TextChoices):
        EXCELLENT = "excellent", "Excellent"
        GOOD = "good", "Good"
        FAIR = "fair", "Fair"
        POOR = "poor", "Poor"

    class Color(models.TextChoices):
        BLACK = "black", "Black"
        WHITE = "white", "White"
        RED = "red", "Red"
        BLUE = "blue", "Blue"
        ORANGE = "orange", "Orange"
        YELLOW = "yellow", "Yellow"
        GREEN = "green", "Green"
        SILVER = "silver", "Silver"
        GREY = "grey", "Grey"
        BROWN = "brown", "Brown"
        CUSTOM = "custom", "Custom"

    seller = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="listings",
    )
    status = models.CharField(
        max_length=20, choices=Status.choices, default=Status.ACTIVE
    )
    make = models.CharField(max_length=100)
    model = models.CharField(max_length=100)
    year = models.PositiveSmallIntegerField()
    mileage = models.PositiveIntegerField()
    price = models.DecimalField(max_digits=10, decimal_places=2)
    bike_type = models.CharField(max_length=20, choices=BikeType.choices)
    color = models.CharField(max_length=10, choices=Color.choices)
    color_custom = models.CharField(max_length=100, blank=True)
    condition = models.CharField(max_length=10, choices=Condition.choices)
    description = models.TextField(blank=True)
    location_lat = models.FloatField()
    location_lng = models.FloatField()
    location_label = models.CharField(max_length=255, blank=True)
    photos = models.ManyToManyField(Photo, through="ListingPhoto", blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]

    def __str__(self):
        return f"{self.year} {self.make} {self.model}"

    @property
    def primary_photo(self):
        lp = self.listing_photos.order_by("photo__order").select_related("photo").first()
        return lp.photo if lp else None


class ListingPhoto(models.Model):
    listing = models.ForeignKey(
        Listing, on_delete=models.CASCADE, related_name="listing_photos"
    )
    photo = models.ForeignKey(Photo, on_delete=models.CASCADE)

    class Meta:
        unique_together = [("listing", "photo")]
        ordering = ["photo__order"]


class SavedListing(models.Model):
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="saved_listings",
    )
    listing = models.ForeignKey(
        Listing, on_delete=models.CASCADE, related_name="saved_by"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        unique_together = [("user", "listing")]
