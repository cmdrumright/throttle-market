import Cookies from "js-cookie";
import type {
  Listing,
  ListingFilters,
  MapPin,
  PaginatedResponse,
  SavedListing,
  User,
} from "@/types";

const BASE_URL = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:8000";

function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  return localStorage.getItem("access_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getAccessToken();
  const headers: Record<string, string> = {
    ...(options.body instanceof FormData
      ? {}
      : { "Content-Type": "application/json" }),
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers as Record<string, string>),
  };

  const res = await fetch(`${BASE_URL}${path}`, { ...options, headers });

  if (res.status === 401) {
    // Attempt token refresh
    const refreshed = await refreshAccessToken();
    if (refreshed) {
      return request<T>(path, options);
    }
    clearTokens();
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw Object.assign(new Error(res.statusText), { status: res.status, data });
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

async function refreshAccessToken(): Promise<boolean> {
  const refresh = localStorage.getItem("refresh_token");
  if (!refresh) return false;
  try {
    const res = await fetch(`${BASE_URL}/api/auth/token/refresh/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ refresh }),
    });
    if (!res.ok) return false;
    const data = await res.json();
    localStorage.setItem("access_token", data.access);
    return true;
  } catch {
    return false;
  }
}

export function storeTokens(access: string, refresh: string) {
  localStorage.setItem("access_token", access);
  localStorage.setItem("refresh_token", refresh);
}

export function storeUserId(id: number) {
  localStorage.setItem("user_id", String(id));
}

export function getStoredUserId(): number | null {
  if (typeof window === "undefined") return null;
  const id = localStorage.getItem("user_id");
  return id ? Number(id) : null;
}

export function clearTokens() {
  localStorage.removeItem("access_token");
  localStorage.removeItem("refresh_token");
  localStorage.removeItem("user_id");
}

export function isLoggedIn(): boolean {
  if (typeof window === "undefined") return false;
  return !!localStorage.getItem("access_token");
}

// Auth
export async function register(
  email: string,
  displayName: string,
  password: string
): Promise<{ user: User; access: string; refresh: string }> {
  return request("/api/auth/register/", {
    method: "POST",
    body: JSON.stringify({ email, display_name: displayName, password }),
  });
}

export async function login(
  email: string,
  password: string
): Promise<{ access: string; refresh: string }> {
  return request("/api/auth/login/", {
    method: "POST",
    body: JSON.stringify({ email, password }),
  });
}

export async function logout(refresh: string): Promise<void> {
  return request("/api/auth/logout/", {
    method: "POST",
    body: JSON.stringify({ refresh }),
  });
}

export async function getMe(): Promise<User> {
  return request("/api/auth/me/");
}

// Listings
function buildListingParams(filters: ListingFilters): string {
  const params = new URLSearchParams();
  Object.entries(filters).forEach(([k, v]) => {
    if (v !== undefined && v !== "") params.set(k, String(v));
  });
  return params.toString();
}

export async function getListings(
  filters: ListingFilters = {},
  page = 1
): Promise<PaginatedResponse<Listing>> {
  const params = buildListingParams(filters);
  return request(`/api/listings/?page=${page}&${params}`);
}

export async function getMapPins(filters: ListingFilters = {}): Promise<MapPin[]> {
  const params = buildListingParams(filters);
  return request(`/api/listings/map/?${params}`);
}

export async function getListing(id: number): Promise<Listing> {
  return request(`/api/listings/${id}/`);
}

export async function createListing(data: Partial<Listing>): Promise<Listing> {
  return request("/api/listings/", {
    method: "POST",
    body: JSON.stringify(data),
  });
}

export async function updateListing(
  id: number,
  data: Partial<Listing>
): Promise<Listing> {
  return request(`/api/listings/${id}/`, {
    method: "PATCH",
    body: JSON.stringify(data),
  });
}

export async function updateListingStatus(
  id: number,
  status: Listing["status"]
): Promise<Listing> {
  return request(`/api/listings/${id}/status/`, {
    method: "PATCH",
    body: JSON.stringify({ status }),
  });
}

export async function deleteListing(id: number): Promise<void> {
  return request(`/api/listings/${id}/`, { method: "DELETE" });
}

export async function uploadPhotos(
  listingId: number,
  files: File[]
): Promise<{ id: number; url: string; order: number }[]> {
  const body = new FormData();
  files.forEach((f) => body.append("photos", f));
  return request(`/api/listings/${listingId}/photos/`, {
    method: "POST",
    body,
  });
}

export async function deletePhoto(photoId: number): Promise<void> {
  return request(`/api/photos/${photoId}/`, { method: "DELETE" });
}

// Saved listings
export async function getSavedListings(): Promise<SavedListing[]> {
  return request("/api/saved/");
}

export async function saveListing(listingId: number): Promise<SavedListing> {
  return request("/api/saved/", {
    method: "POST",
    body: JSON.stringify({ listing_id: listingId }),
  });
}

export async function unsaveListing(listingId: number): Promise<void> {
  return request(`/api/saved/${listingId}/`, { method: "DELETE" });
}
