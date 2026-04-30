from django.contrib import admin
from .models import Listing, ListingPhoto, Photo, SavedListing


class ListingPhotoInline(admin.TabularInline):
    model = ListingPhoto
    extra = 0


@admin.register(Listing)
class ListingAdmin(admin.ModelAdmin):
    list_display = ["__str__", "seller", "status", "price", "mileage", "created_at"]
    list_filter = ["status", "bike_type", "color", "condition"]
    search_fields = ["make", "model", "seller__email", "seller__display_name"]
    inlines = [ListingPhotoInline]


@admin.register(Photo)
class PhotoAdmin(admin.ModelAdmin):
    list_display = ["id", "file_path", "order", "uploaded_at"]


@admin.register(SavedListing)
class SavedListingAdmin(admin.ModelAdmin):
    list_display = ["user", "listing", "created_at"]
