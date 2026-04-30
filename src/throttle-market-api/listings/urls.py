from django.urls import path

from .views import (
    ListingDetailView,
    ListingListCreateView,
    ListingPhotoUploadView,
    ListingStatusView,
    MapPinsView,
    PhotoDeleteView,
    SavedListingDeleteView,
    SavedListingListView,
)

urlpatterns = [
    path("listings/", ListingListCreateView.as_view(), name="listing-list-create"),
    path("listings/map/", MapPinsView.as_view(), name="listing-map-pins"),
    path("listings/<int:pk>/", ListingDetailView.as_view(), name="listing-detail"),
    path("listings/<int:pk>/status/", ListingStatusView.as_view(), name="listing-status"),
    path("listings/<int:pk>/photos/", ListingPhotoUploadView.as_view(), name="listing-photos"),
    path("photos/<int:pk>/", PhotoDeleteView.as_view(), name="photo-delete"),
    path("saved/", SavedListingListView.as_view(), name="saved-list"),
    path("saved/<int:listing_id>/", SavedListingDeleteView.as_view(), name="saved-delete"),
]
