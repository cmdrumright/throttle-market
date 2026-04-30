import django_filters
from .models import Listing


class ListingFilter(django_filters.FilterSet):
    make = django_filters.CharFilter(lookup_expr="iexact")
    model = django_filters.CharFilter(lookup_expr="iexact")
    year_min = django_filters.NumberFilter(field_name="year", lookup_expr="gte")
    year_max = django_filters.NumberFilter(field_name="year", lookup_expr="lte")
    price_min = django_filters.NumberFilter(field_name="price", lookup_expr="gte")
    price_max = django_filters.NumberFilter(field_name="price", lookup_expr="lte")
    mileage_min = django_filters.NumberFilter(field_name="mileage", lookup_expr="gte")
    mileage_max = django_filters.NumberFilter(field_name="mileage", lookup_expr="lte")
    bike_type = django_filters.CharFilter(lookup_expr="iexact")
    color = django_filters.CharFilter(lookup_expr="iexact")
    condition = django_filters.CharFilter(lookup_expr="iexact")
    status = django_filters.CharFilter(lookup_expr="iexact")
    seller = django_filters.NumberFilter(field_name="seller__id")

    class Meta:
        model = Listing
        fields = [
            "make",
            "model",
            "year_min",
            "year_max",
            "price_min",
            "price_max",
            "mileage_min",
            "mileage_max",
            "bike_type",
            "color",
            "condition",
            "status",
            "seller",
        ]
