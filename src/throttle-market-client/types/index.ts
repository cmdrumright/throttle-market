export type UserRole = "member" | "admin";

export interface User {
  id: number;
  email: string;
  display_name: string;
  avatar_url: string;
  role: UserRole;
  date_joined: string;
}

export type ListingStatus = "active" | "pending_viewing" | "sold";

export type BikeType =
  | "sport"
  | "cruiser"
  | "touring"
  | "adventure"
  | "dual_sport"
  | "dirt"
  | "naked"
  | "scooter";

export type Condition = "excellent" | "good" | "fair" | "poor";

export type Color =
  | "black"
  | "white"
  | "red"
  | "blue"
  | "orange"
  | "yellow"
  | "green"
  | "silver"
  | "grey"
  | "brown"
  | "custom";

export interface Photo {
  id: number;
  url: string;
  order: number;
  uploaded_at: string;
}

export interface Listing {
  id: number;
  seller: Pick<User, "id" | "display_name" | "avatar_url">;
  status: ListingStatus;
  make: string;
  model: string;
  year: number;
  mileage: number;
  price: string;
  bike_type: BikeType;
  color: Color;
  color_custom: string;
  condition: Condition;
  description: string;
  location_lat: number;
  location_lng: number;
  location_label: string;
  photos: Photo[];
  primary_photo_url: string | null;
  is_saved: boolean;
  created_at: string;
  updated_at: string;
}

export interface MapPin {
  id: number;
  status: ListingStatus;
  make: string;
  model: string;
  year: number;
  price: string;
  mileage: number;
  bike_type: BikeType;
  color: Color;
  location_lat: number;
  location_lng: number;
  location_label: string;
  primary_photo_url: string | null;
}

export interface SavedListing {
  id: number;
  listing: Listing;
  created_at: string;
}

export interface ListingFilters {
  make?: string;
  model?: string;
  year_min?: number;
  year_max?: number;
  price_min?: number;
  price_max?: number;
  mileage_min?: number;
  mileage_max?: number;
  bike_type?: BikeType | "";
  color?: Color | "";
  condition?: Condition | "";
  status?: ListingStatus | "";
  seller?: number;
}

export interface PaginatedResponse<T> {
  count: number;
  next: string | null;
  previous: string | null;
  results: T[];
}

export const BIKE_TYPES: { value: BikeType; label: string }[] = [
  { value: "sport", label: "Sport" },
  { value: "cruiser", label: "Cruiser" },
  { value: "touring", label: "Touring" },
  { value: "adventure", label: "Adventure" },
  { value: "dual_sport", label: "Dual-sport" },
  { value: "dirt", label: "Dirt/Off-road" },
  { value: "naked", label: "Naked/Standard" },
  { value: "scooter", label: "Scooter" },
];

export const CONDITIONS: { value: Condition; label: string }[] = [
  { value: "excellent", label: "Excellent" },
  { value: "good", label: "Good" },
  { value: "fair", label: "Fair" },
  { value: "poor", label: "Poor" },
];

export const COLORS: { value: Color; label: string }[] = [
  { value: "black", label: "Black" },
  { value: "white", label: "White" },
  { value: "red", label: "Red" },
  { value: "blue", label: "Blue" },
  { value: "orange", label: "Orange" },
  { value: "yellow", label: "Yellow" },
  { value: "green", label: "Green" },
  { value: "silver", label: "Silver" },
  { value: "grey", label: "Grey" },
  { value: "brown", label: "Brown" },
  { value: "custom", label: "Custom" },
];
