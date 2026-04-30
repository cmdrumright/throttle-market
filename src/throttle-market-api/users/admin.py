from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin

from .models import User


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    fieldsets = BaseUserAdmin.fieldsets + (
        ("ThrottleMarket", {"fields": ("display_name", "avatar_url", "role")}),
    )
    list_display = ["email", "display_name", "role", "is_staff"]
    search_fields = ["email", "display_name"]
