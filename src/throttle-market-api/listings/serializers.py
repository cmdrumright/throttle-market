from django.contrib.auth import get_user_model
from rest_framework import serializers

from .models import Listing, ListingPhoto, Photo, SavedListing

User = get_user_model()


class PhotoSerializer(serializers.ModelSerializer):
    url = serializers.SerializerMethodField()

    class Meta:
        model = Photo
        fields = ["id", "url", "order", "uploaded_at"]

    def get_url(self, obj):
        request = self.context.get("request")
        if obj.file_path and request:
            return request.build_absolute_uri(obj.file_path.url)
        return None


class SellerSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ["id", "display_name", "avatar_url"]


class ListingSerializer(serializers.ModelSerializer):
    seller = SellerSerializer(read_only=True)
    photos = serializers.SerializerMethodField()
    primary_photo_url = serializers.SerializerMethodField()
    is_saved = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            "id",
            "seller",
            "status",
            "make",
            "model",
            "year",
            "mileage",
            "price",
            "bike_type",
            "color",
            "color_custom",
            "condition",
            "description",
            "location_lat",
            "location_lng",
            "location_label",
            "photos",
            "primary_photo_url",
            "is_saved",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["id", "seller", "created_at", "updated_at"]

    def get_photos(self, obj):
        photos = Photo.objects.filter(listingphoto__listing=obj).order_by("order")
        return PhotoSerializer(photos, many=True, context=self.context).data

    def get_primary_photo_url(self, obj):
        photo = obj.primary_photo
        if photo:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(photo.file_path.url)
        return None

    def get_is_saved(self, obj):
        request = self.context.get("request")
        if request and request.user.is_authenticated:
            return SavedListing.objects.filter(
                user=request.user, listing=obj
            ).exists()
        return False

    def validate(self, data):
        if data.get("color") == Listing.Color.CUSTOM and not data.get("color_custom"):
            raise serializers.ValidationError(
                {"color_custom": "Required when color is Custom."}
            )
        return data


class ListingWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Listing
        fields = [
            "make",
            "model",
            "year",
            "mileage",
            "price",
            "bike_type",
            "color",
            "color_custom",
            "condition",
            "description",
            "location_lat",
            "location_lng",
            "location_label",
        ]

    def validate(self, data):
        if data.get("color") == Listing.Color.CUSTOM and not data.get("color_custom"):
            raise serializers.ValidationError(
                {"color_custom": "Required when color is Custom."}
            )
        return data


class ListingStatusSerializer(serializers.ModelSerializer):
    class Meta:
        model = Listing
        fields = ["status"]


class MapPinSerializer(serializers.ModelSerializer):
    primary_photo_url = serializers.SerializerMethodField()

    class Meta:
        model = Listing
        fields = [
            "id",
            "status",
            "make",
            "model",
            "year",
            "price",
            "mileage",
            "bike_type",
            "color",
            "location_lat",
            "location_lng",
            "location_label",
            "primary_photo_url",
        ]

    def get_primary_photo_url(self, obj):
        photo = obj.primary_photo
        if photo:
            request = self.context.get("request")
            if request:
                return request.build_absolute_uri(photo.file_path.url)
        return None


class PhotoUploadSerializer(serializers.Serializer):
    photos = serializers.ListField(
        child=serializers.ImageField(), max_length=8
    )
    order_start = serializers.IntegerField(default=0)


class SavedListingSerializer(serializers.ModelSerializer):
    listing = ListingSerializer(read_only=True)
    listing_id = serializers.PrimaryKeyRelatedField(
        queryset=Listing.objects.all(), source="listing", write_only=True
    )

    class Meta:
        model = SavedListing
        fields = ["id", "listing", "listing_id", "created_at"]
        read_only_fields = ["id", "created_at"]
