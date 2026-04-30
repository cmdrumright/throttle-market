from django.db.models import Q
from rest_framework import status
from rest_framework.exceptions import PermissionDenied
from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.parsers import MultiPartParser, FormParser
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .filters import ListingFilter
from .models import Listing, ListingPhoto, Photo, SavedListing
from .serializers import (
    ListingSerializer,
    ListingStatusSerializer,
    ListingWriteSerializer,
    MapPinSerializer,
    PhotoSerializer,
    SavedListingSerializer,
)


class ListingListCreateView(ListCreateAPIView):
    permission_classes = [IsAuthenticated]
    filterset_class = ListingFilter
    ordering_fields = ["created_at", "price", "mileage", "year"]
    ordering = ["-created_at"]

    def get_queryset(self):
        qs = Listing.objects.select_related("seller").prefetch_related(
            "listing_photos__photo"
        )
        # By default exclude sold unless explicitly requested
        status_param = self.request.query_params.get("status")
        if not status_param:
            qs = qs.exclude(status=Listing.Status.SOLD)
        return qs

    def get_serializer_class(self):
        if self.request.method == "POST":
            return ListingWriteSerializer
        return ListingSerializer

    def perform_create(self, serializer):
        serializer.save(seller=self.request.user)

    def create(self, request, *args, **kwargs):
        write_serializer = ListingWriteSerializer(data=request.data)
        write_serializer.is_valid(raise_exception=True)
        listing = write_serializer.save(seller=request.user)
        read_serializer = ListingSerializer(listing, context={"request": request})
        return Response(read_serializer.data, status=status.HTTP_201_CREATED)


class ListingDetailView(RetrieveUpdateDestroyAPIView):
    permission_classes = [IsAuthenticated]
    queryset = Listing.objects.select_related("seller").prefetch_related(
        "listing_photos__photo"
    )

    def get_serializer_class(self):
        if self.request.method in ("PUT", "PATCH"):
            return ListingWriteSerializer
        return ListingSerializer

    def _check_owner(self, listing):
        user = self.request.user
        if listing.seller != user and user.role != "admin":
            raise PermissionDenied("You do not own this listing.")

    def update(self, request, *args, **kwargs):
        listing = self.get_object()
        self._check_owner(listing)
        partial = kwargs.pop("partial", False)
        write_serializer = ListingWriteSerializer(
            listing, data=request.data, partial=partial
        )
        write_serializer.is_valid(raise_exception=True)
        listing = write_serializer.save()
        read_serializer = ListingSerializer(listing, context={"request": request})
        return Response(read_serializer.data)

    def destroy(self, request, *args, **kwargs):
        listing = self.get_object()
        self._check_owner(listing)
        listing.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class ListingStatusView(APIView):
    permission_classes = [IsAuthenticated]

    def patch(self, request, pk):
        try:
            listing = Listing.objects.get(pk=pk)
        except Listing.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        if listing.seller != request.user:
            raise PermissionDenied("You do not own this listing.")
        serializer = ListingStatusSerializer(listing, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(ListingSerializer(listing, context={"request": request}).data)


class ListingPhotoUploadView(APIView):
    permission_classes = [IsAuthenticated]
    parser_classes = [MultiPartParser, FormParser]

    def post(self, request, pk):
        try:
            listing = Listing.objects.get(pk=pk)
        except Listing.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        if listing.seller != request.user:
            raise PermissionDenied("You do not own this listing.")

        current_count = listing.listing_photos.count()
        files = request.FILES.getlist("photos")
        if not files:
            return Response(
                {"detail": "No photos provided."}, status=status.HTTP_400_BAD_REQUEST
            )
        if current_count + len(files) > 8:
            return Response(
                {"detail": f"Max 8 photos per listing. Currently have {current_count}."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        created = []
        for i, f in enumerate(files):
            photo = Photo.objects.create(file_path=f, order=current_count + i)
            ListingPhoto.objects.create(listing=listing, photo=photo)
            created.append(photo)

        return Response(
            PhotoSerializer(created, many=True, context={"request": request}).data,
            status=status.HTTP_201_CREATED,
        )


class PhotoDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, pk):
        try:
            photo = Photo.objects.get(pk=pk)
        except Photo.DoesNotExist:
            return Response(status=status.HTTP_404_NOT_FOUND)
        lp = ListingPhoto.objects.filter(photo=photo).select_related("listing").first()
        if not lp:
            return Response(status=status.HTTP_404_NOT_FOUND)
        if lp.listing.seller != request.user and request.user.role != "admin":
            raise PermissionDenied("You do not own this photo.")
        photo.file_path.delete(save=False)
        photo.delete()
        return Response(status=status.HTTP_204_NO_CONTENT)


class MapPinsView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        listings = Listing.objects.exclude(status=Listing.Status.SOLD).prefetch_related(
            "listing_photos__photo"
        )
        serializer = MapPinSerializer(listings, many=True, context={"request": request})
        return Response(serializer.data)


class SavedListingListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        saved = SavedListing.objects.filter(user=request.user).select_related(
            "listing__seller"
        ).prefetch_related("listing__listing_photos__photo")
        serializer = SavedListingSerializer(saved, many=True, context={"request": request})
        return Response(serializer.data)

    def post(self, request):
        serializer = SavedListingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        listing = serializer.validated_data["listing"]
        saved, created = SavedListing.objects.get_or_create(
            user=request.user, listing=listing
        )
        return Response(
            SavedListingSerializer(saved, context={"request": request}).data,
            status=status.HTTP_201_CREATED if created else status.HTTP_200_OK,
        )


class SavedListingDeleteView(APIView):
    permission_classes = [IsAuthenticated]

    def delete(self, request, listing_id):
        deleted, _ = SavedListing.objects.filter(
            user=request.user, listing_id=listing_id
        ).delete()
        if not deleted:
            return Response(status=status.HTTP_404_NOT_FOUND)
        return Response(status=status.HTTP_204_NO_CONTENT)
