import type { Amenity, ItemCategory } from "@/types";

export const AMENITY_LABELS: Record<Amenity, string> = {
  "rooftop-pool": "Rooftop Pool & Spa",
  "fitness-center": "24/7 Fitness Center",
  "study-lounge": "Study Lounge",
  "movie-theater": "Movie Theater",
  "game-room": "Game Room",
  "in-unit-washer-dryer": "In-Unit Washer/Dryer",
  "package-lockers": "Package Lockers",
  "ev-charging": "EV Charging",
  "controlled-access": "Controlled Access",
  "pet-friendly": "Pet Friendly",
  "bbq-area": "BBQ Area",
  "bike-storage": "Bike Storage",
  "courtyard": "Courtyard",
  "concierge": "Concierge",
  "furnished-common-areas": "Furnished Common Areas",
};

export const ITEM_CATEGORY_LABELS: Record<ItemCategory, string> = {
  furniture: "Furniture",
  electronics: "Electronics",
  clothing: "Clothing",
  kitchen: "Kitchen/Home",
  books: "Books/Media",
  "free-stuff": "Free Stuff",
  other: "Other",
};

export const CONDITION_LABELS: Record<string, string> = {
  new: "New",
  "like-new": "Like New",
  good: "Good",
  fair: "Fair",
};

export const LORENZO_ADDRESS = "325 W Adams Blvd, Los Angeles, CA 90007";
