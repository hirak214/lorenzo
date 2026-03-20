export type UserRole = "resident" | "browser";

export type ListingType = "housing" | "item";
export type ListingStatus = "active" | "sold" | "removed";

export type HousingCategory = "sublease" | "lease-transfer" | "roommate-search";
export type SpotType = "private" | "shared" | "hall";
export type GenderPreference = "male" | "female" | "any";
export type DietaryPreference = "vegetarian" | "non-vegetarian" | "any";

export type ItemCategory =
  | "furniture"
  | "electronics"
  | "clothing"
  | "kitchen"
  | "books"
  | "free-stuff"
  | "other";
export type ItemCondition = "new" | "like-new" | "good" | "fair";

export type ParkingType = "fixed" | "tandem" | "none";

export type Amenity =
  | "rooftop-pool"
  | "fitness-center"
  | "study-lounge"
  | "movie-theater"
  | "game-room"
  | "in-unit-washer-dryer"
  | "package-lockers"
  | "ev-charging"
  | "controlled-access"
  | "pet-friendly"
  | "bbq-area"
  | "bike-storage"
  | "courtyard"
  | "concierge"
  | "furnished-common-areas";
