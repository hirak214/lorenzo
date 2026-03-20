# Lorenzo Marketplace Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a community marketplace web app for Lorenzo Housing that replaces WhatsApp for subletting, furniture sales, and roommate search.

**Architecture:** Next.js 14+ App Router monolith with Server Components for reads and Server Actions for mutations. MongoDB Atlas via Mongoose for data, Uploadthing for images, NextAuth for Google OAuth. All deployed on Vercel free tier.

**Tech Stack:** Next.js 14+, TypeScript, Tailwind CSS (custom tokens), MongoDB Atlas, Mongoose, Uploadthing, NextAuth.js, Vercel

**Spec:** `docs/superpowers/specs/2026-03-20-lorenzo-marketplace-design.md`

---

## File Structure

```
lorenzo/
├── .env.example
├── .env.local                    # NOT committed
├── .gitignore
├── LICENSE
├── README.md
├── CONTRIBUTING.md
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts            # Custom design tokens
├── postcss.config.mjs
├── src/
│   ├── app/
│   │   ├── layout.tsx            # Root layout, fonts, metadata
│   │   ├── page.tsx              # Housing browse (landing)
│   │   ├── listing/
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Listing detail
│   │   ├── marketplace/
│   │   │   └── page.tsx          # Item browse
│   │   ├── saved/
│   │   │   └── page.tsx          # Saved listings
│   │   ├── profile/
│   │   │   ├── page.tsx          # Own profile
│   │   │   └── [id]/
│   │   │       └── page.tsx      # Public profile
│   │   ├── new/
│   │   │   └── page.tsx          # Create/edit listing
│   │   ├── claim/
│   │   │   └── page.tsx          # Claim pre-populated listings
│   │   ├── auth/
│   │   │   ├── signin/
│   │   │   │   └── page.tsx      # Sign in page
│   │   │   └── register/
│   │   │       └── page.tsx      # Registration (role + invite code)
│   │   └── api/
│   │       ├── auth/
│   │       │   └── [...nextauth]/
│   │       │       └── route.ts  # NextAuth handler
│   │       └── uploadthing/
│   │           └── route.ts      # Uploadthing webhook
│   ├── components/
│   │   ├── ui/
│   │   │   ├── button.tsx
│   │   │   ├── input.tsx
│   │   │   ├── badge.tsx
│   │   │   ├── skeleton.tsx
│   │   │   ├── avatar.tsx
│   │   │   └── empty-state.tsx
│   │   ├── listing/
│   │   │   ├── listing-card.tsx          # Browse card (housing + item variants)
│   │   │   ├── listing-detail.tsx        # Full detail view
│   │   │   ├── listing-form.tsx          # Create/edit form
│   │   │   ├── photo-gallery.tsx         # Desktop gallery + mobile carousel
│   │   │   ├── photo-upload.tsx          # Uploadthing integration
│   │   │   ├── seller-card.tsx           # Trust/seller info
│   │   │   ├── filter-bar.tsx            # Category tabs + secondary filters
│   │   │   ├── listing-grid.tsx          # Responsive grid with density toggle
│   │   │   └── whatsapp-button.tsx       # CTA with deep link
│   │   ├── layout/
│   │   │   ├── top-nav.tsx
│   │   │   ├── bottom-nav.tsx
│   │   │   ├── mobile-header.tsx
│   │   │   └── fab.tsx
│   │   └── profile/
│   │       ├── profile-header.tsx
│   │       └── my-listings.tsx
│   ├── lib/
│   │   ├── db/
│   │   │   ├── connect.ts                # MongoDB singleton connection
│   │   │   └── models/
│   │   │       ├── user.ts
│   │   │       ├── listing.ts
│   │   │       └── invite-code.ts
│   │   ├── actions/
│   │   │   ├── listing-actions.ts        # CRUD for listings
│   │   │   ├── user-actions.ts           # Profile updates, favorites
│   │   │   ├── auth-actions.ts           # Registration, invite code validation
│   │   │   └── claim-actions.ts          # Claim pre-populated listings
│   │   ├── auth/
│   │   │   └── auth-options.ts           # NextAuth configuration
│   │   ├── uploadthing.ts                # Uploadthing file router
│   │   ├── constants.ts                  # Amenities enum, categories, etc.
│   │   └── utils.ts                      # Shared helpers (WhatsApp URL, formatting)
│   ├── styles/
│   │   └── globals.css                   # CSS custom properties + Tailwind imports
│   └── types/
│       └── index.ts                      # Shared TypeScript types
├── scripts/
│   └── seed-from-chat.ts                 # WhatsApp chat parser + DB seeder
└── __tests__/
    ├── lib/
    │   ├── utils.test.ts
    │   └── actions/
    │       ├── listing-actions.test.ts
    │       └── user-actions.test.ts
    └── components/
        └── ui/
            └── button.test.tsx
```

---

## Task 1: Project Scaffold + Environment

**Files:**
- Create: `package.json`, `tsconfig.json`, `next.config.ts`, `postcss.config.mjs`, `.env.example`, `.gitignore`
- Modify: existing `.gitignore`

- [ ] **Step 1: Initialize Next.js project**

```bash
cd /Users/hirakdesai/Developer/Personal/lorenzo
npx create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --no-turbopack
```

Accept overwriting existing files if prompted. This scaffolds the Next.js project with App Router, TypeScript, Tailwind, and ESLint.

- [ ] **Step 2: Install core dependencies**

```bash
npm install mongoose next-auth uploadthing @uploadthing/react
npm install -D @types/node vitest @vitejs/plugin-react @testing-library/react @testing-library/jest-dom jsdom
```

- [ ] **Step 3: Create `.env.example`**

```env
# MongoDB
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/lorenzo?retryWrites=true&w=majority

# NextAuth
NEXTAUTH_URL=http://localhost:3000
NEXTAUTH_SECRET=generate-a-secret-with-openssl-rand-base64-32
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret

# Uploadthing
UPLOADTHING_TOKEN=your-uploadthing-token
```

- [ ] **Step 4: Create `.env.local` with real credentials**

Copy `.env.example` to `.env.local` and fill in the actual MongoDB URI and Uploadthing token provided by the user. Generate a NextAuth secret with `openssl rand -base64 32`. Google OAuth credentials will need to be created in Google Cloud Console.

- [ ] **Step 5: Update `.gitignore`**

Ensure these entries exist:
```
.env.local
.env*.local
.superpowers/
```

- [ ] **Step 6: Configure Vitest**

Create `vitest.config.ts`:
```typescript
import { defineConfig } from 'vitest/config'
import react from '@vitejs/plugin-react'
import path from 'path'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    globals: true,
    setupFiles: ['./__tests__/setup.ts'],
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
```

Create `__tests__/setup.ts`:
```typescript
import '@testing-library/jest-dom/vitest'
```

Add to `package.json` scripts:
```json
"test": "vitest run",
"test:watch": "vitest"
```

- [ ] **Step 7: Verify scaffold runs**

```bash
npm run dev
```

Expected: Next.js dev server starts on `http://localhost:3000` with the default page.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: scaffold Next.js project with TypeScript, Tailwind, Vitest"
```

---

## Task 2: Design Tokens + Global Styles

**Files:**
- Create: `src/styles/globals.css`, `tailwind.config.ts`

- [ ] **Step 1: Write `tailwind.config.ts` with custom tokens**

```typescript
import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        surface: {
          primary: "#F5F0E8",
          elevated: "#EDE7DC",
          sunken: "#E5DFD5",
          overlay: "rgba(44, 36, 32, 0.6)",
        },
        text: {
          primary: "#2C2420",
          secondary: "rgba(44, 36, 32, 0.55)",
          tertiary: "rgba(44, 36, 32, 0.35)",
          inverse: "#F5F0E8",
        },
        accent: {
          cardinal: "#8B1A1A",
          "cardinal-hover": "#6D1414",
          brass: "#C9A96E",
          "brass-muted": "rgba(201, 169, 110, 0.2)",
        },
        semantic: {
          success: "#3A6B4A",
          warning: "#B8860B",
          error: "#9B2C2C",
          info: "#4A6B8A",
        },
        border: {
          subtle: "rgba(44, 36, 32, 0.08)",
          default: "rgba(44, 36, 32, 0.15)",
          strong: "rgba(44, 36, 32, 0.3)",
        },
        whatsapp: "#25D366",
      },
      fontFamily: {
        display: ["var(--font-dm-serif)", "serif"],
        body: ["var(--font-dm-sans)", "sans-serif"],
      },
      fontSize: {
        display: ["48px", { lineHeight: "1.05", fontWeight: "400" }],
        h1: ["36px", { lineHeight: "1.1", fontWeight: "400" }],
        h2: ["28px", { lineHeight: "1.15", fontWeight: "400" }],
        h3: ["22px", { lineHeight: "1.2", fontWeight: "400" }],
        h4: ["16px", { lineHeight: "1.4", fontWeight: "500" }],
        body: ["14px", { lineHeight: "1.7", fontWeight: "400" }],
        small: ["12px", { lineHeight: "1.5", fontWeight: "400" }],
        caption: ["10px", { lineHeight: "1.4", fontWeight: "400" }],
        price: ["24px", { lineHeight: "1.1", fontWeight: "500" }],
      },
      spacing: {
        "space-1": "4px",
        "space-2": "8px",
        "space-3": "12px",
        "space-4": "16px",
        "space-5": "24px",
        "space-6": "32px",
        "space-7": "40px",
        "space-8": "48px",
        "space-10": "64px",
        "space-12": "80px",
        "space-16": "128px",
      },
      boxShadow: {
        sm: "0 1px 2px rgba(44, 36, 32, 0.04)",
        md: "0 4px 12px rgba(44, 36, 32, 0.06)",
        lg: "0 12px 40px rgba(44, 36, 32, 0.1)",
      },
      borderRadius: {
        none: "0px",
        sm: "2px",
        md: "4px",
        lg: "8px",
      },
      screens: {
        tablet: "768px",
        desktop: "1024px",
      },
      maxWidth: {
        page: "1280px",
      },
    },
  },
  plugins: [],
};

export default config;
```

- [ ] **Step 2: Write `src/styles/globals.css`**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

@layer base {
  body {
    @apply bg-surface-primary text-text-primary font-body;
  }

  /* Focus ring */
  :focus-visible {
    @apply outline-2 outline-offset-2 outline-accent-cardinal;
  }

  /* Skeleton shimmer animation */
  @keyframes shimmer {
    0% { background-position: -200% 0; }
    100% { background-position: 200% 0; }
  }

  .animate-shimmer {
    background: linear-gradient(
      90deg,
      theme('colors.surface.elevated') 25%,
      theme('colors.surface.sunken') 37%,
      theme('colors.surface.elevated') 63%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s ease infinite;
  }
}
```

- [ ] **Step 3: Configure fonts in `src/app/layout.tsx`**

```typescript
import type { Metadata } from "next";
import { DM_Serif_Display, DM_Sans } from "next/font/google";
import "@/styles/globals.css";

const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lorenzo Marketplace",
  description: "Housing and marketplace for Lorenzo residents — 325 W Adams Blvd",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${dmSerifDisplay.variable} ${dmSans.variable}`}>
      <body>{children}</body>
    </html>
  );
}
```

- [ ] **Step 4: Create a simple test page to verify tokens**

Replace `src/app/page.tsx`:
```typescript
export default function Home() {
  return (
    <main className="min-h-screen bg-surface-primary p-space-8">
      <h1 className="font-display text-h1 text-text-primary mb-space-4">
        Lorenzo Marketplace
      </h1>
      <p className="font-body text-body text-text-secondary">
        325 W Adams Blvd, Los Angeles
      </p>
      <div className="mt-space-6 flex gap-space-3">
        <button className="bg-accent-cardinal text-text-inverse px-space-5 py-space-3 text-caption uppercase tracking-[1.5px] hover:bg-accent-cardinal-hover transition-colors">
          Primary Button
        </button>
        <button className="border border-border-default text-text-secondary px-space-5 py-space-3 text-caption uppercase tracking-[1.5px] hover:border-border-strong transition-colors">
          Secondary Button
        </button>
      </div>
    </main>
  );
}
```

- [ ] **Step 5: Verify in browser**

```bash
npm run dev
```

Open `http://localhost:3000`. Verify: cream background, DM Serif Display heading, DM Sans body, cardinal button with hover, secondary button. Sharp corners on everything.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add design token system — Warm Limestone palette, typography, spacing"
```

---

## Task 3: Database Connection + Mongoose Models

**Files:**
- Create: `src/lib/db/connect.ts`, `src/lib/db/models/user.ts`, `src/lib/db/models/listing.ts`, `src/lib/db/models/invite-code.ts`, `src/lib/constants.ts`, `src/types/index.ts`
- Test: `__tests__/lib/utils.test.ts`

- [ ] **Step 1: Write shared types in `src/types/index.ts`**

```typescript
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
```

- [ ] **Step 2: Write constants in `src/lib/constants.ts`**

```typescript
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
```

- [ ] **Step 3: Write `src/lib/db/connect.ts`**

```typescript
import mongoose from "mongoose";

const MONGODB_URI = process.env.MONGODB_URI!;

if (!MONGODB_URI) {
  throw new Error("Please define the MONGODB_URI environment variable in .env.local");
}

let cached = global as typeof globalThis & {
  mongoose: { conn: typeof mongoose | null; promise: Promise<typeof mongoose> | null };
};

if (!cached.mongoose) {
  cached.mongoose = { conn: null, promise: null };
}

export async function connectDB() {
  if (cached.mongoose.conn) {
    return cached.mongoose.conn;
  }

  if (!cached.mongoose.promise) {
    cached.mongoose.promise = mongoose.connect(MONGODB_URI);
  }

  cached.mongoose.conn = await cached.mongoose.promise;
  return cached.mongoose.conn;
}
```

- [ ] **Step 4: Write User model in `src/lib/db/models/user.ts`**

```typescript
import mongoose, { Schema, Document, Model } from "mongoose";
import type { UserRole } from "@/types";

export interface IUser extends Document {
  name: string;
  email: string;
  image?: string;
  role: UserRole;
  unitNumber?: string;
  floor?: number;
  phone?: string;
  inviteCode?: string;
  residentSince?: Date;
  favorites: mongoose.Types.ObjectId[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    image: String,
    role: { type: String, enum: ["resident", "browser"], default: "browser" },
    unitNumber: String,
    floor: Number,
    phone: String,
    inviteCode: String,
    residentSince: Date,
    favorites: [{ type: Schema.Types.ObjectId, ref: "Listing" }],
  },
  { timestamps: true }
);

userSchema.index({ email: 1 }, { unique: true });

export const User: Model<IUser> =
  mongoose.models.User || mongoose.model<IUser>("User", userSchema);
```

- [ ] **Step 5: Write Listing model in `src/lib/db/models/listing.ts`**

```typescript
import mongoose, { Schema, Document, Model } from "mongoose";
import type {
  ListingType,
  ListingStatus,
  HousingCategory,
  SpotType,
  GenderPreference,
  DietaryPreference,
  ParkingType,
  Amenity,
  ItemCategory,
  ItemCondition,
} from "@/types";

export interface IListing extends Document {
  author: mongoose.Types.ObjectId | null;
  type: ListingType;
  status: ListingStatus;
  title: string;
  description: string;
  images: string[];
  isClaimed: boolean;
  originalPosterName?: string;
  originalPosterPhone?: string;
  housing?: {
    category: HousingCategory;
    spotType: SpotType;
    bedrooms: number;
    bathrooms: number;
    rent: number;
    utilitiesIncluded: boolean;
    negotiable: boolean;
    gender: GenderPreference;
    dietary: DietaryPreference;
    furnished: boolean;
    floor: number;
    startDate: Date;
    endDate: Date;
    parking?: {
      available: boolean;
      type: ParkingType;
      level?: string;
      costPerMonth?: number;
    };
    amenities: Amenity[];
  };
  item?: {
    category: ItemCategory;
    price: number;
    condition: ItemCondition;
    pickupFloor?: number;
  };
  createdAt: Date;
  updatedAt: Date;
}

const listingSchema = new Schema<IListing>(
  {
    author: { type: Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, enum: ["housing", "item"], required: true },
    status: { type: String, enum: ["active", "sold", "removed"], default: "active" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    images: [String],
    isClaimed: { type: Boolean, default: true },
    originalPosterName: String,
    originalPosterPhone: String,
    housing: {
      category: { type: String, enum: ["sublease", "lease-transfer", "roommate-search"] },
      spotType: { type: String, enum: ["private", "shared", "hall"] },
      bedrooms: Number,
      bathrooms: Number,
      rent: Number,
      utilitiesIncluded: Boolean,
      negotiable: Boolean,
      gender: { type: String, enum: ["male", "female", "any"] },
      dietary: { type: String, enum: ["vegetarian", "non-vegetarian", "any"] },
      furnished: Boolean,
      floor: Number,
      startDate: Date,
      endDate: Date,
      parking: {
        available: Boolean,
        type: { type: String, enum: ["fixed", "tandem", "none"] },
        level: String,
        costPerMonth: Number,
      },
      amenities: [String],
    },
    item: {
      category: {
        type: String,
        enum: ["furniture", "electronics", "clothing", "kitchen", "books", "free-stuff", "other"],
      },
      price: Number,
      condition: { type: String, enum: ["new", "like-new", "good", "fair"] },
      pickupFloor: Number,
    },
  },
  { timestamps: true }
);

listingSchema.index({ title: "text", description: "text" });
listingSchema.index({ type: 1, status: 1 });
listingSchema.index({ author: 1 });

export const Listing: Model<IListing> =
  mongoose.models.Listing || mongoose.model<IListing>("Listing", listingSchema);
```

- [ ] **Step 6: Write InviteCode model in `src/lib/db/models/invite-code.ts`**

```typescript
import mongoose, { Schema, Document, Model } from "mongoose";

export interface IInviteCode extends Document {
  code: string;
  createdBy: mongoose.Types.ObjectId;
  usedBy: mongoose.Types.ObjectId[];
  maxUses?: number;
  expiresAt?: Date;
  active: boolean;
}

const inviteCodeSchema = new Schema<IInviteCode>(
  {
    code: { type: String, required: true, unique: true },
    createdBy: { type: Schema.Types.ObjectId, ref: "User", required: true },
    usedBy: [{ type: Schema.Types.ObjectId, ref: "User" }],
    maxUses: Number,
    expiresAt: Date,
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

inviteCodeSchema.index({ code: 1 }, { unique: true });

export const InviteCode: Model<IInviteCode> =
  mongoose.models.InviteCode || mongoose.model<IInviteCode>("InviteCode", inviteCodeSchema);
```

- [ ] **Step 7: Write utility helpers in `src/lib/utils.ts`**

```typescript
export function formatBedBath(bedrooms: number, bathrooms: number): string {
  return `${bedrooms}B${bathrooms}B`;
}

export function formatPrice(price: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(price);
}

export function buildWhatsAppUrl(
  phone: string,
  name: string,
  title: string,
  listingId: string
): string {
  const cleanPhone = phone.replace(/\D/g, "");
  const message = `Hi ${name}, I'm interested in your ${title} listing on Lorenzo Marketplace (ID: ${listingId})`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(message)}`;
}

export function timeAgo(date: Date): string {
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 30) return `${days}d ago`;
  const months = Math.floor(days / 30);
  return `${months}mo ago`;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}
```

- [ ] **Step 8: Write tests for utils**

Create `__tests__/lib/utils.test.ts`:
```typescript
import { describe, it, expect } from "vitest";
import {
  formatBedBath,
  formatPrice,
  buildWhatsAppUrl,
  timeAgo,
} from "@/lib/utils";

describe("formatBedBath", () => {
  it("formats bedrooms and bathrooms", () => {
    expect(formatBedBath(3, 3)).toBe("3B3B");
    expect(formatBedBath(2, 1)).toBe("2B1B");
  });
});

describe("formatPrice", () => {
  it("formats USD without decimals", () => {
    expect(formatPrice(850)).toBe("$850");
    expect(formatPrice(1200)).toBe("$1,200");
    expect(formatPrice(0)).toBe("$0");
  });
});

describe("buildWhatsAppUrl", () => {
  it("builds a correct WhatsApp deep link", () => {
    const url = buildWhatsAppUrl("+12131234567", "Rohita", "Private Room", "LZ-001");
    expect(url).toContain("https://wa.me/12131234567");
    expect(url).toContain("Rohita");
    expect(url).toContain("Private%20Room");
    expect(url).toContain("LZ-001");
  });
});

describe("timeAgo", () => {
  it("returns 'just now' for recent dates", () => {
    expect(timeAgo(new Date())).toBe("just now");
  });

  it("returns days for older dates", () => {
    const threeDaysAgo = new Date(Date.now() - 3 * 24 * 60 * 60 * 1000);
    expect(timeAgo(threeDaysAgo)).toBe("3d ago");
  });
});
```

- [ ] **Step 9: Run tests**

```bash
npm run test
```

Expected: All tests pass.

- [ ] **Step 10: Commit**

```bash
git add -A
git commit -m "feat: add MongoDB models (User, Listing, InviteCode), types, constants, utils"
```

---

## Task 4: NextAuth Setup

**Files:**
- Create: `src/lib/auth/auth-options.ts`, `src/app/api/auth/[...nextauth]/route.ts`

- [ ] **Step 1: Write NextAuth configuration**

Create `src/lib/auth/auth-options.ts`:
```typescript
import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";

export const authOptions: NextAuthOptions = {
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID!,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      if (account?.provider === "google") {
        await connectDB();
        const existingUser = await User.findOne({ email: user.email });
        if (!existingUser) {
          // New user — will complete registration on /auth/register
          await User.create({
            name: user.name,
            email: user.email,
            image: user.image,
            role: "browser",
            favorites: [],
          });
        }
      }
      return true;
    },
    async session({ session }) {
      if (session.user?.email) {
        await connectDB();
        const dbUser = await User.findOne({ email: session.user.email });
        if (dbUser) {
          (session.user as any).id = dbUser._id.toString();
          (session.user as any).role = dbUser.role;
          (session.user as any).unitNumber = dbUser.unitNumber;
          (session.user as any).floor = dbUser.floor;
          (session.user as any).phone = dbUser.phone;
        }
      }
      return session;
    },
    async redirect({ url, baseUrl }) {
      // After first sign-in, redirect to register page
      if (url.startsWith(baseUrl)) return url;
      return baseUrl;
    },
  },
  pages: {
    signIn: "/auth/signin",
    newUser: "/auth/register",
  },
  session: {
    strategy: "jwt",
  },
};
```

- [ ] **Step 2: Write the NextAuth route handler**

Create `src/app/api/auth/[...nextauth]/route.ts`:
```typescript
import NextAuth from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";

const handler = NextAuth(authOptions);
export { handler as GET, handler as POST };
```

- [ ] **Step 3: Verify auth route loads**

```bash
npm run dev
```

Navigate to `http://localhost:3000/api/auth/providers`. Expected: JSON response with Google provider config (will show error about missing Google credentials if not yet configured, which is expected at this stage).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: configure NextAuth with Google OAuth and MongoDB user sync"
```

---

## Task 5: UI Component Library

**Files:**
- Create: `src/components/ui/button.tsx`, `src/components/ui/input.tsx`, `src/components/ui/badge.tsx`, `src/components/ui/skeleton.tsx`, `src/components/ui/avatar.tsx`, `src/components/ui/empty-state.tsx`
- Test: `__tests__/components/ui/button.test.tsx`

- [ ] **Step 1: Write Button component**

Create `src/components/ui/button.tsx`:
```typescript
import { ButtonHTMLAttributes, forwardRef } from "react";

type ButtonVariant = "primary" | "secondary" | "brass" | "ghost" | "whatsapp";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    "bg-accent-cardinal text-text-inverse hover:bg-accent-cardinal-hover",
  secondary:
    "bg-transparent text-text-primary border border-border-default hover:border-border-strong",
  brass: "bg-accent-brass text-text-primary hover:opacity-90",
  ghost:
    "bg-transparent text-text-secondary underline underline-offset-4 px-0",
  whatsapp: "bg-whatsapp text-white hover:brightness-110",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = "primary", className = "", children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={`font-body text-caption uppercase tracking-[1.5px] px-space-5 py-space-3 transition-all duration-200 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {children}
      </button>
    );
  }
);

Button.displayName = "Button";
```

- [ ] **Step 2: Write Input component**

Create `src/components/ui/input.tsx`:
```typescript
import { InputHTMLAttributes, forwardRef } from "react";

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
}

export const Input = forwardRef<HTMLInputElement, InputProps>(
  ({ label, className = "", ...props }, ref) => {
    return (
      <div>
        {label && (
          <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">
            {label}
          </label>
        )}
        <input
          ref={ref}
          className={`w-full font-body text-body bg-surface-primary border border-border-default rounded-md px-space-4 py-space-3 text-text-primary placeholder:text-text-tertiary outline-none transition-colors focus:border-accent-cardinal ${className}`}
          {...props}
        />
      </div>
    );
  }
);

Input.displayName = "Input";
```

- [ ] **Step 3: Write Badge component**

Create `src/components/ui/badge.tsx`:
```typescript
type BadgeVariant =
  | "default"
  | "cardinal"
  | "brass"
  | "success"
  | "outline"
  | "subtle";

interface BadgeProps {
  variant?: BadgeVariant;
  children: React.ReactNode;
  className?: string;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: "bg-surface-elevated text-text-secondary",
  cardinal: "bg-accent-cardinal text-text-inverse",
  brass: "bg-accent-brass-muted text-accent-brass",
  success: "bg-semantic-success text-text-inverse",
  outline: "border border-border-default text-text-secondary",
  subtle: "bg-transparent text-text-tertiary",
};

export function Badge({ variant = "default", children, className = "" }: BadgeProps) {
  return (
    <span
      className={`inline-block font-body text-caption uppercase tracking-[1px] px-space-3 py-[3px] rounded-sm ${variantStyles[variant]} ${className}`}
    >
      {children}
    </span>
  );
}
```

- [ ] **Step 4: Write Skeleton component**

Create `src/components/ui/skeleton.tsx`:
```typescript
interface SkeletonProps {
  className?: string;
}

export function Skeleton({ className = "" }: SkeletonProps) {
  return <div className={`animate-shimmer rounded-sm ${className}`} />;
}
```

- [ ] **Step 5: Write Avatar component**

Create `src/components/ui/avatar.tsx`:
```typescript
interface AvatarProps {
  name: string;
  image?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizeStyles = {
  sm: "w-6 h-6 text-[10px]",
  md: "w-8 h-8 text-sm",
  lg: "w-14 h-14 text-h3",
};

export function Avatar({ name, image, size = "md", className = "" }: AvatarProps) {
  const initial = name.charAt(0).toUpperCase();

  if (image) {
    return (
      <img
        src={image}
        alt={name}
        className={`${sizeStyles[size]} object-cover ${className}`}
      />
    );
  }

  return (
    <div
      className={`${sizeStyles[size]} bg-accent-brass-muted text-accent-brass font-display flex items-center justify-center flex-shrink-0 ${className}`}
    >
      {initial}
    </div>
  );
}
```

- [ ] **Step 6: Write EmptyState component**

Create `src/components/ui/empty-state.tsx`:
```typescript
interface EmptyStateProps {
  title: string;
  description?: string;
  action?: React.ReactNode;
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-space-16 text-center">
      <h3 className="font-display text-h3 text-text-primary mb-space-2">
        {title}
      </h3>
      {description && (
        <p className="text-body text-text-secondary max-w-md mb-space-6">
          {description}
        </p>
      )}
      {action}
    </div>
  );
}
```

- [ ] **Step 7: Write Button test**

Create `__tests__/components/ui/button.test.tsx`:
```typescript
import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import { Button } from "@/components/ui/button";

describe("Button", () => {
  it("renders children", () => {
    render(<Button>Click me</Button>);
    expect(screen.getByText("Click me")).toBeInTheDocument();
  });

  it("applies primary variant by default", () => {
    render(<Button>Primary</Button>);
    const button = screen.getByText("Primary");
    expect(button.className).toContain("bg-accent-cardinal");
  });

  it("applies secondary variant", () => {
    render(<Button variant="secondary">Secondary</Button>);
    const button = screen.getByText("Secondary");
    expect(button.className).toContain("border");
  });

  it("applies whatsapp variant", () => {
    render(<Button variant="whatsapp">Contact</Button>);
    const button = screen.getByText("Contact");
    expect(button.className).toContain("bg-whatsapp");
  });
});
```

- [ ] **Step 8: Run tests**

```bash
npm run test
```

Expected: All tests pass.

- [ ] **Step 9: Commit**

```bash
git add -A
git commit -m "feat: add UI component library — Button, Input, Badge, Skeleton, Avatar, EmptyState"
```

---

## Task 6: Layout Shell (Navigation)

**Files:**
- Create: `src/components/layout/top-nav.tsx`, `src/components/layout/bottom-nav.tsx`, `src/components/layout/mobile-header.tsx`, `src/components/layout/fab.tsx`
- Modify: `src/app/layout.tsx`

- [ ] **Step 1: Write TopNav component**

Create `src/components/layout/top-nav.tsx`:
```typescript
"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useEffect, useCallback } from "react";
import { Avatar } from "@/components/ui/avatar";

function SearchBar() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const [query, setQuery] = useState(searchParams.get("q") ?? "");

  const handleSearch = useCallback(
    (value: string) => {
      const params = new URLSearchParams(searchParams.toString());
      if (value) {
        params.set("q", value);
      } else {
        params.delete("q");
      }
      const target = pathname === "/marketplace" ? "/marketplace" : "/";
      router.push(`${target}?${params.toString()}`, { scroll: false });
    },
    [router, searchParams, pathname]
  );

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(query), 300);
    return () => clearTimeout(timer);
  }, [query, handleSearch]);

  return (
    <div className="flex items-center gap-space-2 px-space-4 py-space-2 bg-surface-elevated border border-border-subtle rounded-md w-[220px] focus-within:w-[320px] focus-within:border-accent-cardinal focus-within:shadow-[0_0_0_3px_rgba(139,26,26,0.06)] transition-all">
      <span className="text-text-tertiary text-[14px] flex-shrink-0">⌕</span>
      <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search..."
        className="bg-transparent outline-none font-body text-[13px] text-text-primary w-full placeholder:text-text-tertiary"
      />
    </div>
  );
}

interface TopNavProps {
  user?: { name: string; image?: string; role?: string } | null;
}

export function TopNav({ user }: TopNavProps) {
  const pathname = usePathname();

  const links = [
    { href: "/", label: "Housing", active: pathname === "/" },
    { href: "/marketplace", label: "Marketplace", active: pathname === "/marketplace" },
    { href: "/saved", label: "Saved", active: pathname === "/saved" },
  ];

  return (
    <nav className="hidden tablet:flex items-center justify-between px-space-7 py-space-4 border-b border-border-subtle sticky top-0 bg-surface-primary z-10 max-w-page mx-auto">
      <div className="flex items-center gap-space-8">
        <Link href="/" className="block">
          <div className="font-display text-h3 text-text-primary leading-none">
            Lorenzo
          </div>
          <div className="text-caption tracking-[1px] text-text-tertiary mt-[2px]">
            325 W Adams Blvd
          </div>
        </Link>
        <div className="flex gap-space-6">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={`text-caption uppercase tracking-[1.5px] pb-[4px] transition-colors ${
                link.active
                  ? "text-text-primary border-b-[1.5px] border-text-primary"
                  : "text-text-tertiary hover:text-text-primary"
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-space-4">
        <SearchBar />
        {user?.role === "resident" && (
          <Link
            href="/new"
            className="bg-accent-cardinal text-text-inverse px-space-5 py-space-2 text-caption uppercase tracking-[1.5px] hover:bg-accent-cardinal-hover transition-colors"
          >
            + New Listing
          </Link>
        )}
        {user ? (
          <Link href="/profile">
            <Avatar name={user.name} image={user.image} size="md" />
          </Link>
        ) : (
          <Link
            href="/auth/signin"
            className="text-caption uppercase tracking-[1.5px] text-text-secondary hover:text-text-primary transition-colors"
          >
            Sign In
          </Link>
        )}
      </div>
    </nav>
  );
}
```

- [ ] **Step 2: Write MobileHeader component**

Create `src/components/layout/mobile-header.tsx`:
```typescript
"use client";

import Link from "next/link";
import { Avatar } from "@/components/ui/avatar";

interface MobileHeaderProps {
  user?: { name: string; image?: string } | null;
}

export function MobileHeader({ user }: MobileHeaderProps) {
  return (
    <header className="flex tablet:hidden items-center justify-between px-space-4 py-space-3">
      <Link href="/">
        <div className="font-display text-[24px] leading-none">Lorenzo</div>
        <div className="text-caption tracking-[0.5px] text-text-tertiary mt-[2px]">
          325 W Adams Blvd
        </div>
      </Link>
      {user ? (
        <Link href="/profile">
          <Avatar name={user.name} image={user.image} size="sm" />
        </Link>
      ) : (
        <Link
          href="/auth/signin"
          className="text-caption uppercase tracking-[1.5px] text-text-secondary"
        >
          Sign In
        </Link>
      )}
    </header>
  );
}
```

- [ ] **Step 3: Write BottomNav component**

Create `src/components/layout/bottom-nav.tsx`:
```typescript
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function BottomNav() {
  const pathname = usePathname();

  const items = [
    { href: "/", label: "Housing", icon: "⌂", active: pathname === "/" },
    { href: "/marketplace", label: "Market", icon: "◻", active: pathname === "/marketplace" },
    { href: "/saved", label: "Saved", icon: "♡", active: pathname === "/saved" },
    { href: "/profile", label: "Profile", icon: "○", active: pathname === "/profile" },
  ];

  return (
    <nav className="flex tablet:hidden justify-around items-center py-space-3 pb-space-5 border-t border-border-subtle bg-surface-primary fixed bottom-0 left-0 right-0 z-10">
      {items.map((item) => (
        <Link
          key={item.href}
          href={item.href}
          className="flex flex-col items-center"
          aria-label={item.label}
        >
          <span className="text-[18px] mb-[2px]">{item.icon}</span>
          <span
            className={`text-[9px] uppercase tracking-[1px] ${
              item.active
                ? "text-text-primary font-medium"
                : "text-text-tertiary"
            }`}
          >
            {item.label}
          </span>
        </Link>
      ))}
    </nav>
  );
}
```

- [ ] **Step 4: Write FAB component**

Create `src/components/layout/fab.tsx`:
```typescript
import Link from "next/link";

export function FAB() {
  return (
    <Link
      href="/new"
      className="fixed bottom-24 right-5 w-[52px] h-[52px] bg-accent-cardinal text-text-inverse flex items-center justify-center text-[28px] font-light shadow-lg z-20 tablet:hidden"
      aria-label="Create new listing"
    >
      +
    </Link>
  );
}
```

- [ ] **Step 5: Create SessionProvider wrapper**

Create `src/components/layout/session-provider.tsx`:
```typescript
"use client";

import { SessionProvider as NextAuthProvider } from "next-auth/react";

export function SessionProvider({ children }: { children: React.ReactNode }) {
  return <NextAuthProvider>{children}</NextAuthProvider>;
}
```

- [ ] **Step 6: Update `src/app/layout.tsx` with layout components**

```typescript
import type { Metadata } from "next";
import { DM_Serif_Display, DM_Sans } from "next/font/google";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { SessionProvider } from "@/components/layout/session-provider";
import { TopNav } from "@/components/layout/top-nav";
import { MobileHeader } from "@/components/layout/mobile-header";
import { BottomNav } from "@/components/layout/bottom-nav";
import { FAB } from "@/components/layout/fab";
import "@/styles/globals.css";

const dmSerifDisplay = DM_Serif_Display({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-dm-serif",
  display: "swap",
});

const dmSans = DM_Sans({
  subsets: ["latin"],
  variable: "--font-dm-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Lorenzo Marketplace",
  description: "Housing and marketplace for Lorenzo residents — 325 W Adams Blvd",
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);
  const user = session?.user
    ? {
        name: session.user.name ?? "User",
        image: session.user.image ?? undefined,
        role: (session.user as any).role,
      }
    : null;

  return (
    <html lang="en" className={`${dmSerifDisplay.variable} ${dmSans.variable}`}>
      <body>
        <SessionProvider>
          <TopNav user={user} />
          <MobileHeader user={user} />
          <main className="max-w-page mx-auto pb-24 tablet:pb-0">
            {children}
          </main>
          <BottomNav />
          {user?.role === "resident" && <FAB />}
        </SessionProvider>
      </body>
    </html>
  );
}
```

- [ ] **Step 7: Verify layout in browser**

```bash
npm run dev
```

Check desktop (>768px): sticky top nav with Lorenzo logo, section links, sign in. Check mobile (<768px): mobile header + bottom nav.

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: add responsive layout — TopNav with search, BottomNav, MobileHeader, FAB, SessionProvider"
```

---

## Task 7: Listing Card + Grid Components

**Files:**
- Create: `src/components/listing/listing-card.tsx`, `src/components/listing/listing-grid.tsx`, `src/components/listing/filter-bar.tsx`

- [ ] **Step 1: Write ListingCard component**

Create `src/components/listing/listing-card.tsx`:
```typescript
"use client";

import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { formatBedBath, formatPrice } from "@/lib/utils";
import type { IListing } from "@/lib/db/models/listing";
import type { IUser } from "@/lib/db/models/user";

interface ListingCardProps {
  listing: IListing & { author: IUser | null };
}

const categoryBadgeVariants: Record<string, { variant: "cardinal" | "brass" | "default"; label: string }> = {
  sublease: { variant: "cardinal", label: "Sublease" },
  "lease-transfer": { variant: "brass", label: "Lease Transfer" },
  "roommate-search": { variant: "default", label: "Roommate" },
};

export function ListingCard({ listing }: ListingCardProps) {
  const isHousing = listing.type === "housing" && listing.housing;
  const isItem = listing.type === "item" && listing.item;

  const price = isHousing
    ? formatPrice(listing.housing!.rent)
    : isItem
    ? listing.item!.price === 0
      ? "Free"
      : formatPrice(listing.item!.price)
    : "";

  const priceUnit = isHousing ? "/mo" : "";

  const categoryInfo = isHousing
    ? categoryBadgeVariants[listing.housing!.category] ?? { variant: "default" as const, label: listing.housing!.category }
    : null;

  return (
    <Link href={`/listing/${listing._id}`} className="block">
      <article className="border border-border-subtle overflow-hidden transition-all duration-200 hover:shadow-md hover:-translate-y-[2px] bg-surface-primary">
        {/* Image */}
        <div className="h-[200px] bg-surface-elevated relative overflow-hidden">
          {listing.images[0] ? (
            <img
              src={listing.images[0]}
              alt={`${listing.title} photo`}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-caption text-text-tertiary tracking-[1px]">
              No Photo
            </div>
          )}
          {categoryInfo && (
            <div className="absolute bottom-3 left-3">
              <Badge variant={categoryInfo.variant}>{categoryInfo.label}</Badge>
            </div>
          )}
          {isItem && listing.item!.price === 0 && (
            <div className="absolute bottom-3 left-3">
              <Badge variant="success">Free</Badge>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="p-space-4 pb-space-5">
          <div className="flex justify-between items-start mb-space-2">
            <h3 className="font-display text-[18px] leading-tight">
              {listing.title}
            </h3>
            <div className="text-[18px] font-medium text-accent-cardinal whitespace-nowrap ml-space-3">
              {price}
              {priceUnit && (
                <span className="text-caption text-text-tertiary font-normal">
                  {priceUnit}
                </span>
              )}
            </div>
          </div>

          {/* Meta */}
          <div className="text-small text-text-secondary mb-space-3">
            {isHousing && (
              <>
                {formatBedBath(listing.housing!.bedrooms, listing.housing!.bathrooms)}
                {" · Floor "}
                {listing.housing!.floor}
                {listing.housing!.gender !== "any" &&
                  ` · ${listing.housing!.gender.charAt(0).toUpperCase() + listing.housing!.gender.slice(1)} only`}
              </>
            )}
            {isItem && (
              <>
                {listing.item!.condition && `${listing.item!.condition.charAt(0).toUpperCase() + listing.item!.condition.slice(1)}`}
                {listing.item!.pickupFloor && ` · Floor ${listing.item!.pickupFloor}`}
              </>
            )}
          </div>

          {/* Tags */}
          {isHousing && (
            <div className="flex gap-space-2 flex-wrap mb-space-3">
              {listing.housing!.furnished && <Badge>Furnished</Badge>}
              {listing.housing!.utilitiesIncluded && <Badge>Utils Incl.</Badge>}
              {listing.housing!.negotiable && <Badge variant="outline">Negotiable</Badge>}
            </div>
          )}

          {/* Seller strip */}
          {listing.author && (
            <div className="flex items-center gap-space-2 pt-space-3 border-t border-border-subtle">
              <Avatar name={listing.author.name} image={listing.author.image} size="sm" />
              <span className="text-caption text-text-secondary">
                {listing.author.name}
                {listing.author.unitNumber && ` · Unit ${listing.author.unitNumber}`}
              </span>
              {listing.author.role === "resident" && (
                <span className="text-[8px] text-semantic-success ml-auto">
                  ● Verified
                </span>
              )}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
```

- [ ] **Step 2: Write ListingGrid component**

Create `src/components/listing/listing-grid.tsx`:
```typescript
"use client";

import { useState, useEffect } from "react";
import { ListingCard } from "./listing-card";
import { Skeleton } from "@/components/ui/skeleton";
import type { IListing } from "@/lib/db/models/listing";
import type { IUser } from "@/lib/db/models/user";

type Density = "comfortable" | "compact";

interface ListingGridProps {
  listings: (IListing & { author: IUser | null })[];
  loading?: boolean;
}

export function ListingGrid({ listings, loading }: ListingGridProps) {
  const [density, setDensity] = useState<Density>("comfortable");

  useEffect(() => {
    const saved = localStorage.getItem("lorenzo-density") as Density | null;
    if (saved) setDensity(saved);
  }, []);

  const toggleDensity = (d: Density) => {
    setDensity(d);
    localStorage.setItem("lorenzo-density", d);
  };

  const gridCols =
    density === "comfortable"
      ? "grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3"
      : "grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-4";

  if (loading) {
    return (
      <div className={`grid ${gridCols} gap-space-5 p-space-7`}>
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="border border-border-subtle" style={{ opacity: 1 - i * 0.15 }}>
            <Skeleton className="h-[200px]" />
            <div className="p-space-4">
              <div className="flex justify-between mb-space-2">
                <Skeleton className="w-[120px] h-5" />
                <Skeleton className="w-[70px] h-5" />
              </div>
              <Skeleton className="w-[180px] h-[14px] mb-space-3" />
              <div className="flex gap-space-2">
                <Skeleton className="w-[60px] h-5" />
                <Skeleton className="w-[60px] h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div>
      {/* Density toggle — desktop only */}
      <div className="hidden desktop:flex justify-end px-space-7 pt-space-4">
        <div className="flex border border-border-default">
          <button
            onClick={() => toggleDensity("comfortable")}
            className={`px-space-2 py-space-2 text-small ${
              density === "comfortable"
                ? "bg-text-primary text-text-inverse"
                : "text-text-tertiary"
            }`}
            aria-label="Comfortable density"
          >
            ▦
          </button>
          <button
            onClick={() => toggleDensity("compact")}
            className={`px-space-2 py-space-2 text-small ${
              density === "compact"
                ? "bg-text-primary text-text-inverse"
                : "text-text-tertiary"
            }`}
            aria-label="Compact density"
          >
            ▤
          </button>
        </div>
      </div>

      <div className={`grid ${gridCols} gap-space-5 p-space-7 pt-space-4`}>
        {listings.map((listing) => (
          <ListingCard key={listing._id.toString()} listing={listing} />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write FilterBar component**

Create `src/components/listing/filter-bar.tsx`:
```typescript
"use client";

import { useRouter, useSearchParams } from "next/navigation";

interface FilterBarProps {
  type: "housing" | "item";
}

const housingCategories = [
  { value: "", label: "All" },
  { value: "sublease", label: "Sublease" },
  { value: "lease-transfer", label: "Lease Transfer" },
  { value: "roommate-search", label: "Roommate Search" },
];

const itemCategories = [
  { value: "", label: "All" },
  { value: "furniture", label: "Furniture" },
  { value: "electronics", label: "Electronics" },
  { value: "clothing", label: "Clothing" },
  { value: "kitchen", label: "Kitchen" },
  { value: "books", label: "Books" },
  { value: "free-stuff", label: "Free Stuff" },
  { value: "other", label: "Other" },
];

export function FilterBar({ type }: FilterBarProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const activeCategory = searchParams.get("category") ?? "";

  const categories = type === "housing" ? housingCategories : itemCategories;

  const setCategory = (category: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (category) {
      params.set("category", category);
    } else {
      params.delete("category");
    }
    router.push(`?${params.toString()}`, { scroll: false });
  };

  return (
    <div className="px-space-7 py-space-5 border-b border-border-subtle">
      {/* Category tabs */}
      <div className="flex gap-space-6 border-b border-border-subtle mb-space-4">
        {categories.map((cat) => (
          <button
            key={cat.value}
            onClick={() => setCategory(cat.value)}
            className={`text-caption uppercase tracking-[1px] pb-space-3 -mb-px transition-colors ${
              activeCategory === cat.value
                ? "text-accent-cardinal border-b-2 border-accent-cardinal"
                : "text-text-tertiary hover:text-text-primary"
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add ListingCard, ListingGrid, FilterBar components"
```

---

## Task 8: Housing Browse Page (Landing)

**Files:**
- Create: `src/lib/actions/listing-actions.ts`
- Modify: `src/app/page.tsx`

- [ ] **Step 1: Write listing server actions**

Create `src/lib/actions/listing-actions.ts`:
```typescript
"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";

export async function getActiveListings(type: "housing" | "item", category?: string) {
  await connectDB();

  const query: Record<string, any> = { status: "active", type };

  if (type === "housing" && category) {
    query["housing.category"] = category;
  }
  if (type === "item" && category) {
    query["item.category"] = category;
  }

  const listings = await Listing.find(query)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .sort({ createdAt: -1 })
    .lean();

  return JSON.parse(JSON.stringify(listings));
}

export async function getListingById(id: string) {
  await connectDB();

  const listing = await Listing.findById(id)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .lean();

  if (!listing) return null;

  return JSON.parse(JSON.stringify(listing));
}

export async function searchListings(query: string, type?: "housing" | "item") {
  await connectDB();

  const filter: Record<string, any> = {
    status: "active",
    $text: { $search: query },
  };

  if (type) filter.type = type;

  const listings = await Listing.find(filter)
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .sort({ score: { $meta: "textScore" } })
    .lean();

  return JSON.parse(JSON.stringify(listings));
}
```

- [ ] **Step 2: Write Housing Browse page**

Replace `src/app/page.tsx`:
```typescript
import { Suspense } from "react";
import { getActiveListings } from "@/lib/actions/listing-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { FilterBar } from "@/components/listing/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface HomeProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const listings = await getActiveListings("housing", params.category);

  return (
    <div>
      {/* Page header */}
      <div className="px-space-7 pt-space-8">
        <h1 className="font-display text-[40px] leading-[1.05] text-text-primary">
          Housing
        </h1>
        <p className="text-body text-text-secondary mt-space-2">
          Find your next home at Lorenzo
        </p>
        <p className="text-caption text-text-tertiary tracking-[1px] mt-space-1">
          {listings.length} active listing{listings.length !== 1 ? "s" : ""}
        </p>
      </div>

      {/* Filters */}
      <Suspense fallback={null}>
        <FilterBar type="housing" />
      </Suspense>

      {/* Results */}
      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="No listings found"
          description="Try broadening your search or check back later for new listings."
          action={
            <Link href="/">
              <Button variant="secondary">Clear filters</Button>
            </Link>
          }
        />
      )}
    </div>
  );
}
```

- [ ] **Step 3: Verify in browser**

```bash
npm run dev
```

The page should render with "Housing" heading, filter bar, and empty state (since DB has no data yet).

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add Housing browse page with server-side data fetching and filters"
```

---

## Task 9: Listing Detail Page

**Files:**
- Create: `src/app/listing/[id]/page.tsx`, `src/components/listing/listing-detail.tsx`, `src/components/listing/seller-card.tsx`, `src/components/listing/whatsapp-button.tsx`, `src/components/listing/photo-gallery.tsx`

- [ ] **Step 1: Write WhatsAppButton component**

Create `src/components/listing/whatsapp-button.tsx`:
```typescript
"use client";

import { Button } from "@/components/ui/button";
import { buildWhatsAppUrl } from "@/lib/utils";

interface WhatsAppButtonProps {
  phone: string;
  name: string;
  title: string;
  listingId: string;
}

export function WhatsAppButton({ phone, name, title, listingId }: WhatsAppButtonProps) {
  const url = buildWhatsAppUrl(phone, name, title, listingId);

  return (
    <div>
      <a href={url} target="_blank" rel="noopener noreferrer" className="block">
        <Button variant="whatsapp" className="w-full mb-space-2">
          Contact on WhatsApp
        </Button>
      </a>
      <p className="text-caption text-text-tertiary text-center">
        Opens WhatsApp with a pre-filled message about this listing
      </p>
    </div>
  );
}
```

- [ ] **Step 2: Write SellerCard component**

Create `src/components/listing/seller-card.tsx`:
```typescript
import { Avatar } from "@/components/ui/avatar";
import { formatDate, timeAgo } from "@/lib/utils";

interface SellerCardProps {
  author: {
    name: string;
    image?: string;
    unitNumber?: string;
    floor?: number;
    role: string;
    residentSince?: string;
  };
  listingCreatedAt: string;
  activeListingsCount: number;
}

export function SellerCard({ author, listingCreatedAt, activeListingsCount }: SellerCardProps) {
  return (
    <div className="bg-surface-elevated p-space-5">
      <div className="flex gap-space-4 mb-space-4">
        <Avatar name={author.name} image={author.image} size="lg" />
        <div>
          <div className="text-h4 font-medium">{author.name}</div>
          <div className="text-caption uppercase tracking-[1px] text-text-tertiary mt-[2px]">
            {author.unitNumber && `Unit ${author.unitNumber}`}
            {author.floor && ` · Floor ${author.floor}`}
            {author.residentSince &&
              ` · Resident since ${formatDate(new Date(author.residentSince))}`}
          </div>
          {author.role === "resident" && (
            <>
              <div className="text-caption text-semantic-success flex items-center gap-[4px] mt-space-2">
                <span className="text-[8px]">●</span> Verified Lorenzo Resident
              </div>
              <div className="text-caption text-text-tertiary mt-[4px]">
                Identity confirmed via building invite code and Google account
              </div>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-space-3 pt-space-4 border-t border-border-subtle">
        <div>
          <div className="text-caption uppercase tracking-[1px] text-text-tertiary mb-[4px]">
            Listed
          </div>
          <div className="text-body font-medium">
            {timeAgo(new Date(listingCreatedAt))}
          </div>
        </div>
        <div>
          <div className="text-caption uppercase tracking-[1px] text-text-tertiary mb-[4px]">
            Active Listings
          </div>
          <div className="text-body font-medium">{activeListingsCount}</div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write PhotoGallery component**

Create `src/components/listing/photo-gallery.tsx`:
```typescript
"use client";

import { useState } from "react";

interface PhotoGalleryProps {
  images: string[];
  title: string;
}

export function PhotoGallery({ images, title }: PhotoGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);

  if (images.length === 0) {
    return (
      <div className="h-[300px] tablet:h-[420px] bg-surface-elevated flex items-center justify-center text-caption text-text-tertiary tracking-[1px]">
        No photos
      </div>
    );
  }

  return (
    <>
      {/* Desktop: 2:1 grid */}
      <div className="hidden tablet:grid grid-cols-[2fr_1fr] gap-[2px] h-[420px]">
        <div className="overflow-hidden cursor-pointer">
          <img
            src={images[0]}
            alt={`${title} photo 1 of ${images.length}`}
            className="w-full h-full object-cover"
          />
        </div>
        <div className="grid grid-rows-2 gap-[2px]">
          {images.slice(1, 3).map((img, i) => (
            <div key={i} className="overflow-hidden cursor-pointer relative">
              <img
                src={img}
                alt={`${title} photo ${i + 2} of ${images.length}`}
                className="w-full h-full object-cover"
              />
              {i === 1 && images.length > 3 && (
                <div className="absolute bottom-3 right-3 text-caption tracking-[1px] px-space-3 py-[4px] bg-surface-overlay text-text-inverse">
                  +{images.length - 3} photos
                </div>
              )}
            </div>
          ))}
          {images.length === 1 && (
            <div className="bg-surface-elevated flex items-center justify-center text-caption text-text-tertiary">
              1 photo
            </div>
          )}
        </div>
      </div>

      {/* Mobile: carousel */}
      <div className="tablet:hidden relative h-[260px]">
        <img
          src={images[activeIndex]}
          alt={`${title} photo ${activeIndex + 1} of ${images.length}`}
          className="w-full h-full object-cover"
        />
        <div className="absolute bottom-3 right-4 text-caption tracking-[1px] px-space-3 py-[4px] bg-surface-overlay text-text-inverse">
          {activeIndex + 1} / {images.length}
        </div>
        {images.length > 1 && (
          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-[6px]">
            {images.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                className={`w-[6px] h-[6px] rounded-full ${
                  i === activeIndex ? "bg-white" : "bg-white/40"
                }`}
                aria-label={`Go to photo ${i + 1}`}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}
```

- [ ] **Step 4: Write Listing Detail page**

Create `src/app/listing/[id]/page.tsx`:
```typescript
import { notFound } from "next/navigation";
import { getListingById, getActiveListings } from "@/lib/actions/listing-actions";
import { PhotoGallery } from "@/components/listing/photo-gallery";
import { SellerCard } from "@/components/listing/seller-card";
import { WhatsAppButton } from "@/components/listing/whatsapp-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatPrice, formatBedBath, formatDate } from "@/lib/utils";
import { AMENITY_LABELS, CONDITION_LABELS } from "@/lib/constants";
import Link from "next/link";

interface ListingPageProps {
  params: Promise<{ id: string }>;
}

export default async function ListingPage({ params }: ListingPageProps) {
  const { id } = await params;
  const listing = await getListingById(id);
  if (!listing) notFound();

  const isHousing = listing.type === "housing" && listing.housing;
  const isItem = listing.type === "item" && listing.item;

  // Count author's active listings
  let activeListingsCount = 0;
  if (listing.author) {
    const { countAuthorListings } = await import("@/lib/actions/listing-actions");
    activeListingsCount = await countAuthorListings(listing.author._id);
  }

  return (
    <div>
      {/* Breadcrumb */}
      <div className="px-space-7 py-space-4 text-caption text-text-tertiary tracking-[0.5px]">
        <Link href={isHousing ? "/" : "/marketplace"} className="hover:text-text-primary transition-colors">
          {isHousing ? "Housing" : "Marketplace"}
        </Link>
        <span className="mx-space-2">→</span>
        {listing.title}
      </div>

      {/* Photo gallery */}
      <div className="px-space-7">
        <PhotoGallery images={listing.images} title={listing.title} />
      </div>

      {/* Content */}
      <div className="px-space-7 grid grid-cols-1 desktop:grid-cols-[1fr_380px]">
        {/* Left: Details */}
        <div className="py-space-7 desktop:pr-space-8 desktop:border-r desktop:border-border-subtle">
          {/* Badges */}
          <div className="flex gap-space-2 mb-space-4 flex-wrap">
            {isHousing && (
              <>
                <Badge>{listing.housing!.category.replace("-", " ")}</Badge>
                {listing.housing!.furnished && <Badge variant="success">Furnished</Badge>}
                {listing.housing!.utilitiesIncluded && <Badge variant="brass">Utilities Included</Badge>}
              </>
            )}
            {isItem && listing.item!.condition && (
              <Badge>{CONDITION_LABELS[listing.item!.condition]}</Badge>
            )}
          </div>

          {/* Title */}
          <h1 className="font-display text-h1 mb-space-2">{listing.title}</h1>
          <p className="text-body text-text-secondary mb-space-5">
            {isHousing && (
              <>
                {formatBedBath(listing.housing!.bedrooms, listing.housing!.bathrooms)}
                {" · Floor "}
                {listing.housing!.floor}
              </>
            )}
            {isItem && listing.item!.pickupFloor && `Pickup: Floor ${listing.item!.pickupFloor}`}
          </p>

          {/* Price */}
          <div className="flex items-baseline gap-space-4 mb-space-6 pb-space-6 border-b border-border-subtle">
            <span className="text-[32px] font-medium text-accent-cardinal">
              {isHousing
                ? formatPrice(listing.housing!.rent)
                : listing.item!.price === 0
                ? "Free"
                : formatPrice(listing.item!.price)}
              {isHousing && (
                <span className="text-body text-text-tertiary font-normal">/month</span>
              )}
            </span>
            {isHousing && listing.housing!.negotiable && (
              <Badge variant="success">Negotiable</Badge>
            )}
          </div>

          {/* Housing detail grid */}
          {isHousing && (
            <div className="grid grid-cols-2 gap-0 mb-space-6">
              {[
                { label: "Room Type", value: listing.housing!.spotType },
                { label: "Layout", value: formatBedBath(listing.housing!.bedrooms, listing.housing!.bathrooms) },
                { label: "Gender", value: listing.housing!.gender === "any" ? "Any" : `${listing.housing!.gender.charAt(0).toUpperCase() + listing.housing!.gender.slice(1)} only` },
                { label: "Dietary", value: listing.housing!.dietary === "any" ? "Any" : listing.housing!.dietary },
                { label: "Move-in", value: formatDate(new Date(listing.housing!.startDate)) },
                { label: "Move-out", value: formatDate(new Date(listing.housing!.endDate)) },
                { label: "Floor", value: `${listing.housing!.floor}` },
                { label: "Parking", value: listing.housing!.parking?.available ? `${listing.housing!.parking.type}${listing.housing!.parking.level ? ` · ${listing.housing!.parking.level}` : ""}` : "None" },
              ].map((field, i) => (
                <div
                  key={field.label}
                  className={`py-space-4 border-b border-border-subtle ${
                    i % 2 === 0 ? "pr-space-5" : "pl-space-5 border-l border-border-subtle"
                  }`}
                >
                  <div className="text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">
                    {field.label}
                  </div>
                  <div className="text-body font-medium capitalize">{field.value}</div>
                </div>
              ))}
            </div>
          )}

          {/* Description */}
          {listing.description && (
            <>
              <h2 className="font-display text-h3 mb-space-4 mt-space-6">
                About this listing
              </h2>
              <p className="text-body text-text-secondary leading-[1.8] max-w-[600px] whitespace-pre-line">
                {listing.description}
              </p>
            </>
          )}

          {/* Amenities */}
          {isHousing && listing.housing!.amenities?.length > 0 && (
            <>
              <h2 className="font-display text-h3 mb-space-4 mt-space-6">
                Building Amenities
              </h2>
              <div className="grid grid-cols-2 gap-space-2">
                {listing.housing!.amenities.map((a: string) => (
                  <div key={a} className="flex items-center gap-space-2 text-small text-text-secondary py-space-2">
                    <div className="w-1 h-1 bg-accent-brass flex-shrink-0" />
                    {AMENITY_LABELS[a as keyof typeof AMENITY_LABELS] ?? a}
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Right: Sidebar */}
        <div className="py-space-7 desktop:pl-space-7">
          {/* Seller card */}
          {listing.author && (
            <SellerCard
              author={listing.author}
              listingCreatedAt={listing.createdAt}
              activeListingsCount={activeListingsCount}
            />
          )}

          {/* CTA */}
          <div className="mt-space-5">
            {listing.author?.phone ? (
              <WhatsAppButton
                phone={listing.author.phone}
                name={listing.author.name}
                title={listing.title}
                listingId={listing._id}
              />
            ) : (
              <Button variant="secondary" className="w-full" disabled>
                No contact info available
              </Button>
            )}
            <Button variant="secondary" className="w-full mt-space-2">
              ♡ Save Listing
            </Button>
          </div>

          {/* Safety note */}
          <div className="mt-space-5 p-space-4 bg-[rgba(58,107,74,0.06)] border-l-2 border-semantic-success">
            <div className="text-caption font-medium mb-[3px]">
              Community Marketplace
            </div>
            <div className="text-small text-text-secondary leading-[1.6]">
              All listings are posted by verified Lorenzo residents. Meet in
              common areas for exchanges. Never send money before seeing the
              item or apartment in person.
            </div>
          </div>

          {/* Listing meta */}
          <div className="mt-space-5 pt-space-4 border-t border-border-subtle text-caption text-text-tertiary flex flex-col gap-space-2">
            <div>Posted {formatDate(new Date(listing.createdAt))}</div>
            <div>Listing ID: {listing._id}</div>
            <button className="text-accent-cardinal text-left mt-space-1">
              Report this listing
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Verify listing detail page renders**

```bash
npm run dev
```

Navigate to `/listing/any-id` — should show 404 (no data yet). The structure is correct.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: add Listing Detail page with seller card, WhatsApp CTA, photo gallery"
```

---

## Task 10: Uploadthing + Create Listing Flow

**Files:**
- Create: `src/lib/uploadthing.ts`, `src/app/api/uploadthing/route.ts`, `src/components/listing/photo-upload.tsx`, `src/components/listing/listing-form.tsx`, `src/app/new/page.tsx`

- [ ] **Step 1: Configure Uploadthing file router**

Create `src/lib/uploadthing.ts`:
```typescript
import { createUploadthing, type FileRouter } from "uploadthing/next";

const f = createUploadthing();

export const ourFileRouter = {
  listingImage: f({ image: { maxFileSize: "2MB", maxFileCount: 8 } })
    .middleware(async () => {
      return {};
    })
    .onUploadComplete(async ({ file }) => {
      return { url: file.ufsUrl };
    }),
} satisfies FileRouter;

export type OurFileRouter = typeof ourFileRouter;
```

- [ ] **Step 2: Create Uploadthing API route**

Create `src/app/api/uploadthing/route.ts`:
```typescript
import { createRouteHandler } from "uploadthing/next";
import { ourFileRouter } from "@/lib/uploadthing";

export const { GET, POST } = createRouteHandler({
  router: ourFileRouter,
});
```

- [ ] **Step 3: Write PhotoUpload component**

Create `src/components/listing/photo-upload.tsx`:
```typescript
"use client";

import { useCallback } from "react";
import { useUploadThing } from "@uploadthing/react";
import type { OurFileRouter } from "@/lib/uploadthing";

interface PhotoUploadProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxPhotos: number;
}

export function PhotoUpload({ images, onChange, maxPhotos }: PhotoUploadProps) {
  const { startUpload, isUploading } = useUploadThing("listingImage");

  const handleUpload = useCallback(
    async (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files ?? []);
      if (!files.length) return;

      const remaining = maxPhotos - images.length;
      const toUpload = files.slice(0, remaining);

      const res = await startUpload(toUpload);
      if (res) {
        const urls = res.map((r) => r.ufsUrl);
        onChange([...images, ...urls]);
      }
    },
    [images, onChange, maxPhotos, startUpload]
  );

  const removeImage = (index: number) => {
    onChange(images.filter((_, i) => i !== index));
  };

  return (
    <div>
      <div className="grid grid-cols-3 tablet:grid-cols-4 gap-space-3 mb-space-4">
        {images.map((url, i) => (
          <div key={url} className="relative aspect-square">
            <img
              src={url}
              alt={`Upload ${i + 1}`}
              className="w-full h-full object-cover"
            />
            <button
              onClick={() => removeImage(i)}
              className="absolute top-1 right-1 w-5 h-5 bg-surface-overlay text-text-inverse text-[12px] flex items-center justify-center"
              aria-label={`Remove photo ${i + 1}`}
            >
              ×
            </button>
            {i === 0 && (
              <div className="absolute bottom-1 left-1 text-[8px] bg-surface-overlay text-text-inverse px-1">
                Cover
              </div>
            )}
          </div>
        ))}

        {images.length < maxPhotos && (
          <label className="aspect-square border border-dashed border-border-default flex flex-col items-center justify-center cursor-pointer hover:border-border-strong transition-colors">
            <span className="text-[24px] text-text-tertiary mb-space-1">+</span>
            <span className="text-caption text-text-tertiary">
              {isUploading ? "Uploading..." : "Add Photo"}
            </span>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={handleUpload}
              className="hidden"
              disabled={isUploading}
            />
          </label>
        )}
      </div>
      <p className="text-caption text-text-tertiary">
        {images.length} / {maxPhotos} photos · Max 2 MB each · JPEG, PNG, WebP
      </p>
    </div>
  );
}
```

- [ ] **Step 4: Write ListingForm component**

Create `src/components/listing/listing-form.tsx`:
```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { PhotoUpload } from "./photo-upload";
import { createListing, updateListing } from "@/lib/actions/listing-actions";
import { AMENITY_LABELS, ITEM_CATEGORY_LABELS } from "@/lib/constants";
import type { ListingType, HousingCategory, SpotType, GenderPreference, DietaryPreference, ItemCategory, ItemCondition, Amenity } from "@/types";

type Step = "type" | "photos" | "details" | "preview";

interface ListingFormProps {
  existing?: any | null;
}

export function ListingForm({ existing }: ListingFormProps) {
  const router = useRouter();
  const isEditing = !!existing;

  const [step, setStep] = useState<Step>(isEditing ? "details" : "type");
  const [submitting, setSubmitting] = useState(false);

  // Shared fields
  const [type, setType] = useState<ListingType>(existing?.type ?? "housing");
  const [title, setTitle] = useState(existing?.title ?? "");
  const [description, setDescription] = useState(existing?.description ?? "");
  const [images, setImages] = useState<string[]>(existing?.images ?? []);

  // Housing fields
  const [housingCategory, setHousingCategory] = useState<HousingCategory>(existing?.housing?.category ?? "sublease");
  const [spotType, setSpotType] = useState<SpotType>(existing?.housing?.spotType ?? "private");
  const [bedrooms, setBedrooms] = useState(existing?.housing?.bedrooms ?? 3);
  const [bathrooms, setBathrooms] = useState(existing?.housing?.bathrooms ?? 3);
  const [rent, setRent] = useState(existing?.housing?.rent ?? 0);
  const [utilitiesIncluded, setUtilitiesIncluded] = useState(existing?.housing?.utilitiesIncluded ?? false);
  const [negotiable, setNegotiable] = useState(existing?.housing?.negotiable ?? false);
  const [gender, setGender] = useState<GenderPreference>(existing?.housing?.gender ?? "any");
  const [dietary, setDietary] = useState<DietaryPreference>(existing?.housing?.dietary ?? "any");
  const [furnished, setFurnished] = useState(existing?.housing?.furnished ?? false);
  const [floor, setFloor] = useState(existing?.housing?.floor ?? 1);
  const [startDate, setStartDate] = useState(existing?.housing?.startDate?.split("T")[0] ?? "");
  const [endDate, setEndDate] = useState(existing?.housing?.endDate?.split("T")[0] ?? "");
  const [parkingAvailable, setParkingAvailable] = useState(existing?.housing?.parking?.available ?? false);
  const [parkingType, setParkingType] = useState(existing?.housing?.parking?.type ?? "fixed");
  const [parkingLevel, setParkingLevel] = useState(existing?.housing?.parking?.level ?? "");
  const [amenities, setAmenities] = useState<Amenity[]>(existing?.housing?.amenities ?? []);

  // Item fields
  const [itemCategory, setItemCategory] = useState<ItemCategory>(existing?.item?.category ?? "furniture");
  const [itemPrice, setItemPrice] = useState(existing?.item?.price ?? 0);
  const [isFree, setIsFree] = useState(existing?.item?.price === 0);
  const [condition, setCondition] = useState<ItemCondition>(existing?.item?.condition ?? "good");
  const [pickupFloor, setPickupFloor] = useState(existing?.item?.pickupFloor ?? 0);

  const maxPhotos = type === "housing" ? 8 : 5;

  const toggleAmenity = (a: Amenity) => {
    setAmenities((prev) =>
      prev.includes(a) ? prev.filter((x) => x !== a) : [...prev, a]
    );
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const data: any = { type, title, description, images };

    if (type === "housing") {
      data.housing = {
        category: housingCategory, spotType, bedrooms, bathrooms,
        rent, utilitiesIncluded, negotiable, gender, dietary,
        furnished, floor, startDate: new Date(startDate), endDate: new Date(endDate),
        parking: parkingAvailable ? { available: true, type: parkingType, level: parkingLevel || undefined } : undefined,
        amenities,
      };
    } else {
      data.item = {
        category: itemCategory, price: isFree ? 0 : itemPrice,
        condition, pickupFloor: pickupFloor || undefined,
      };
    }

    if (isEditing) {
      await updateListing(existing._id, data);
      router.push(`/listing/${existing._id}`);
    } else {
      const listing = await createListing(data);
      router.push(`/listing/${listing._id}`);
    }
  };

  // --- Step: Type Selection ---
  if (step === "type") {
    return (
      <div className="grid grid-cols-2 gap-space-5">
        {(["housing", "item"] as const).map((t) => (
          <button
            key={t}
            onClick={() => { setType(t); setStep("photos"); }}
            className={`p-space-8 border text-center transition-all hover:shadow-md ${
              type === t ? "border-accent-cardinal" : "border-border-default"
            }`}
          >
            <div className="font-display text-h2 mb-space-2">
              {t === "housing" ? "Housing" : "Item"}
            </div>
            <div className="text-small text-text-secondary">
              {t === "housing" ? "Sublease, lease transfer, or roommate search" : "Furniture, electronics, or free stuff"}
            </div>
          </button>
        ))}
      </div>
    );
  }

  // --- Step: Photos ---
  if (step === "photos") {
    return (
      <div>
        <h2 className="font-display text-h3 mb-space-5">Photos</h2>
        <PhotoUpload images={images} onChange={setImages} maxPhotos={maxPhotos} />
        <div className="flex gap-space-3 mt-space-6">
          {!isEditing && <Button variant="secondary" onClick={() => setStep("type")}>Back</Button>}
          <Button onClick={() => setStep("details")}>Continue</Button>
        </div>
      </div>
    );
  }

  // --- Step: Details ---
  if (step === "details") {
    return (
      <div>
        <h2 className="font-display text-h3 mb-space-5">Details</h2>

        <Input label="Title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder={type === "housing" ? "e.g. Private Room" : "e.g. IKEA Desk"} className="mb-space-4" />

        {type === "housing" ? (
          <div className="space-y-space-4">
            {/* Category */}
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Category</label>
              <div className="flex gap-space-2">
                {(["sublease", "lease-transfer", "roommate-search"] as const).map((c) => (
                  <button key={c} onClick={() => setHousingCategory(c)} className={`px-space-4 py-space-2 text-caption uppercase tracking-[1px] border ${housingCategory === c ? "bg-text-primary text-text-inverse border-text-primary" : "border-border-default text-text-secondary"}`}>
                    {c.replace("-", " ")}
                  </button>
                ))}
              </div>
            </div>

            {/* Spot type */}
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Room Type</label>
              <div className="flex gap-space-2">
                {(["private", "shared", "hall"] as const).map((s) => (
                  <button key={s} onClick={() => setSpotType(s)} className={`px-space-4 py-space-2 text-caption uppercase tracking-[1px] border ${spotType === s ? "bg-text-primary text-text-inverse border-text-primary" : "border-border-default text-text-secondary"}`}>
                    {s}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <Input label="Bedrooms" type="number" min={1} max={6} value={bedrooms} onChange={(e) => setBedrooms(Number(e.target.value))} />
              <Input label="Bathrooms" type="number" min={1} max={6} value={bathrooms} onChange={(e) => setBathrooms(Number(e.target.value))} />
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <Input label="Monthly Rent ($)" type="number" min={0} value={rent} onChange={(e) => setRent(Number(e.target.value))} />
              <Input label="Floor" type="number" min={1} max={30} value={floor} onChange={(e) => setFloor(Number(e.target.value))} />
            </div>

            <div className="flex gap-space-5 flex-wrap">
              {[
                { label: "Utilities Included", value: utilitiesIncluded, set: setUtilitiesIncluded },
                { label: "Negotiable", value: negotiable, set: setNegotiable },
                { label: "Furnished", value: furnished, set: setFurnished },
              ].map(({ label, value, set }) => (
                <label key={label} className="flex items-center gap-space-2 text-small text-text-secondary cursor-pointer">
                  <input type="checkbox" checked={value} onChange={(e) => set(e.target.checked)} className="accent-accent-cardinal" />
                  {label}
                </label>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <div>
                <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Gender Preference</label>
                <select value={gender} onChange={(e) => setGender(e.target.value as GenderPreference)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                  <option value="any">Any</option>
                  <option value="female">Female only</option>
                  <option value="male">Male only</option>
                </select>
              </div>
              <div>
                <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Dietary</label>
                <select value={dietary} onChange={(e) => setDietary(e.target.value as DietaryPreference)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                  <option value="any">Any</option>
                  <option value="vegetarian">Vegetarian</option>
                  <option value="non-vegetarian">Non-vegetarian</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-space-4">
              <Input label="Start Date" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} />
              <Input label="End Date" type="date" value={endDate} onChange={(e) => setEndDate(e.target.value)} />
            </div>

            {/* Parking */}
            <label className="flex items-center gap-space-2 text-small text-text-secondary cursor-pointer">
              <input type="checkbox" checked={parkingAvailable} onChange={(e) => setParkingAvailable(e.target.checked)} className="accent-accent-cardinal" />
              Parking Available
            </label>
            {parkingAvailable && (
              <div className="grid grid-cols-2 gap-space-4 pl-space-5">
                <div>
                  <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Parking Type</label>
                  <select value={parkingType} onChange={(e) => setParkingType(e.target.value)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                    <option value="fixed">Fixed</option>
                    <option value="tandem">Tandem</option>
                  </select>
                </div>
                <Input label="Parking Level" value={parkingLevel} onChange={(e) => setParkingLevel(e.target.value)} placeholder="e.g. B1" />
              </div>
            )}

            {/* Amenities */}
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Amenities</label>
              <div className="flex flex-wrap gap-space-2">
                {(Object.keys(AMENITY_LABELS) as Amenity[]).map((a) => (
                  <button key={a} onClick={() => toggleAmenity(a)} className={`text-caption px-space-3 py-[4px] border ${amenities.includes(a) ? "bg-accent-cardinal text-text-inverse border-accent-cardinal" : "border-border-default text-text-secondary"}`}>
                    {AMENITY_LABELS[a]}
                  </button>
                ))}
              </div>
            </div>
          </div>
        ) : (
          /* Item fields */
          <div className="space-y-space-4">
            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Category</label>
              <select value={itemCategory} onChange={(e) => setItemCategory(e.target.value as ItemCategory)} className="w-full border border-border-default bg-surface-primary p-space-3 text-body">
                {(Object.entries(ITEM_CATEGORY_LABELS)).map(([val, label]) => (
                  <option key={val} value={val}>{label}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-space-4">
              <label className="flex items-center gap-space-2 text-small text-text-secondary cursor-pointer">
                <input type="checkbox" checked={isFree} onChange={(e) => { setIsFree(e.target.checked); if (e.target.checked) setItemPrice(0); }} className="accent-accent-cardinal" />
                Free
              </label>
              {!isFree && <Input label="Price ($)" type="number" min={0} value={itemPrice} onChange={(e) => setItemPrice(Number(e.target.value))} />}
            </div>

            <div>
              <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Condition</label>
              <div className="flex gap-space-2">
                {(["new", "like-new", "good", "fair"] as const).map((c) => (
                  <button key={c} onClick={() => setCondition(c)} className={`px-space-4 py-space-2 text-caption uppercase tracking-[1px] border ${condition === c ? "bg-text-primary text-text-inverse border-text-primary" : "border-border-default text-text-secondary"}`}>
                    {c}
                  </button>
                ))}
              </div>
            </div>

            <Input label="Pickup Floor" type="number" min={0} value={pickupFloor} onChange={(e) => setPickupFloor(Number(e.target.value))} />
          </div>
        )}

        {/* Description (shared) */}
        <div className="mt-space-4">
          <label className="block text-caption uppercase tracking-[1.5px] text-text-tertiary mb-space-2">Description</label>
          <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} placeholder="Tell potential roommates or buyers about this listing..." className="w-full border border-border-default bg-surface-primary p-space-4 text-body text-text-primary resize-none outline-none focus:border-accent-cardinal" />
        </div>

        <div className="flex gap-space-3 mt-space-6">
          <Button variant="secondary" onClick={() => setStep("photos")}>Back</Button>
          <Button onClick={() => setStep("preview")}>Preview</Button>
        </div>
      </div>
    );
  }

  // --- Step: Preview ---
  return (
    <div>
      <h2 className="font-display text-h3 mb-space-5">Preview</h2>

      {/* Photo preview */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 gap-[2px] mb-space-5 h-[200px]">
          {images.slice(0, 3).map((url, i) => (
            <img key={url} src={url} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
          ))}
        </div>
      )}

      <h3 className="font-display text-h2 mb-space-2">{title || "Untitled"}</h3>

      {type === "housing" && (
        <div className="space-y-space-2 mb-space-4">
          <div className="flex gap-space-2">
            <Badge>{housingCategory.replace("-", " ")}</Badge>
            <Badge>{spotType}</Badge>
          </div>
          <div className="text-price text-accent-cardinal">${rent}<span className="text-small text-text-tertiary">/mo</span></div>
          <div className="text-small text-text-secondary">{bedrooms}B{bathrooms}B · Floor {floor} · {gender}</div>
        </div>
      )}

      {type === "item" && (
        <div className="space-y-space-2 mb-space-4">
          <Badge>{ITEM_CATEGORY_LABELS[itemCategory]}</Badge>
          <div className="text-price text-accent-cardinal">{isFree ? "Free" : `$${itemPrice}`}</div>
          <div className="text-small text-text-secondary">{condition} · Floor {pickupFloor}</div>
        </div>
      )}

      {description && <p className="text-body text-text-secondary whitespace-pre-line mb-space-6">{description}</p>}

      <div className="flex gap-space-3">
        <Button variant="secondary" onClick={() => setStep("details")}>Edit</Button>
        <Button onClick={handleSubmit} disabled={submitting || !title}>
          {submitting ? "Publishing..." : isEditing ? "Save Changes" : "Publish"}
        </Button>
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Write server actions for create/update/delete**

Add to `src/lib/actions/listing-actions.ts`:
```typescript
export async function countAuthorListings(authorId: string): Promise<number> {
  await connectDB();
  return Listing.countDocuments({ author: authorId, status: "active" });
}

export async function createListing(data: any) {
  await connectDB();
  const listing = await Listing.create({
    ...data,
    status: "active",
    isClaimed: true,
  });
  return JSON.parse(JSON.stringify(listing));
}

export async function updateListing(id: string, data: any) {
  await connectDB();
  const listing = await Listing.findByIdAndUpdate(id, data, { new: true });
  return listing ? JSON.parse(JSON.stringify(listing)) : null;
}

export async function updateListingStatus(id: string, status: "sold" | "removed") {
  await connectDB();
  await Listing.findByIdAndUpdate(id, { status });
}
```

- [ ] **Step 6: Write the Create/Edit page**

Create `src/app/new/page.tsx`:
```typescript
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getListingById } from "@/lib/actions/listing-actions";
import { ListingForm } from "@/components/listing/listing-form";

interface NewPageProps {
  searchParams: Promise<{ type?: string; edit?: string }>;
}

export default async function NewListingPage({ searchParams }: NewPageProps) {
  const session = await getServerSession(authOptions);
  if (!session?.user || (session.user as any).role !== "resident") {
    redirect("/auth/signin");
  }

  const params = await searchParams;
  let existingListing = null;

  if (params.edit) {
    existingListing = await getListingById(params.edit);
    if (!existingListing || existingListing.author?.email !== session.user.email) {
      redirect("/");
    }
  }

  return (
    <div className="px-space-7 py-space-8 max-w-[700px] mx-auto">
      <h1 className="font-display text-h1 mb-space-6">
        {existingListing ? "Edit Listing" : "New Listing"}
      </h1>
      <ListingForm existing={existingListing} />
    </div>
  );
}
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: add Uploadthing integration, photo upload, create/edit listing flow"
```

---

## Task 11: Marketplace Browse Page

**Files:**
- Create: `src/app/marketplace/page.tsx`

- [ ] **Step 1: Write Marketplace page**

Create `src/app/marketplace/page.tsx`:
```typescript
import { Suspense } from "react";
import { getActiveListings } from "@/lib/actions/listing-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { FilterBar } from "@/components/listing/filter-bar";
import { EmptyState } from "@/components/ui/empty-state";

interface MarketplaceProps {
  searchParams: Promise<{ category?: string }>;
}

export default async function MarketplacePage({ searchParams }: MarketplaceProps) {
  const params = await searchParams;
  const listings = await getActiveListings("item", params.category);

  return (
    <div>
      <div className="px-space-7 pt-space-8">
        <h1 className="font-display text-[40px] leading-[1.05]">Marketplace</h1>
        <p className="text-body text-text-secondary mt-space-2">
          Furniture, electronics, and more from Lorenzo residents
        </p>
        <p className="text-caption text-text-tertiary tracking-[1px] mt-space-1">
          {listings.length} active listing{listings.length !== 1 ? "s" : ""}
        </p>
      </div>

      <Suspense fallback={null}>
        <FilterBar type="item" />
      </Suspense>

      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="No items listed"
          description="Check back later or be the first to list something."
        />
      )}
    </div>
  );
}
```

- [ ] **Step 2: Commit**

```bash
git add -A
git commit -m "feat: add Marketplace browse page for items"
```

---

## Task 12: User Profile + Saved Listings + Favorites

**Files:**
- Create: `src/lib/actions/user-actions.ts`, `src/app/profile/page.tsx`, `src/app/profile/[id]/page.tsx`, `src/app/saved/page.tsx`, `src/components/profile/profile-header.tsx`, `src/components/profile/my-listings.tsx`

- [ ] **Step 1: Write user server actions**

Create `src/lib/actions/user-actions.ts`:
```typescript
"use server";

import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";
import { Listing } from "@/lib/db/models/listing";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { revalidatePath } from "next/cache";

export async function toggleFavorite(listingId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return;

  await connectDB();
  const user = await User.findOne({ email: session.user.email });
  if (!user) return;

  const index = user.favorites.findIndex(
    (id) => id.toString() === listingId
  );

  if (index === -1) {
    user.favorites.push(listingId as any);
  } else {
    user.favorites.splice(index, 1);
  }

  await user.save();
  revalidatePath("/saved");
}

export async function updateProfile(data: {
  unitNumber?: string;
  floor?: number;
  phone?: string;
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return;

  await connectDB();
  await User.findOneAndUpdate({ email: session.user.email }, data);
  revalidatePath("/profile");
}

export async function getSavedListings() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return [];

  await connectDB();
  const user = await User.findOne({ email: session.user.email });
  if (!user || user.favorites.length === 0) return [];

  const listings = await Listing.find({
    _id: { $in: user.favorites },
    status: "active",
  })
    .populate("author", "name email image role unitNumber floor phone residentSince")
    .lean();

  return JSON.parse(JSON.stringify(listings));
}

export async function getUserListings(userId: string) {
  await connectDB();
  const listings = await Listing.find({ author: userId, status: { $ne: "removed" } })
    .sort({ createdAt: -1 })
    .lean();
  return JSON.parse(JSON.stringify(listings));
}
```

- [ ] **Step 2: Write Own Profile page**

Create `src/app/profile/page.tsx`:
```typescript
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getUserListings } from "@/lib/actions/user-actions";
import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";
import { Avatar } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { ListingCard } from "@/components/listing/listing-card";
import Link from "next/link";

export default async function ProfilePage() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) redirect("/auth/signin");

  await connectDB();
  const user = await User.findOne({ email: session.user.email }).lean();
  if (!user) redirect("/auth/signin");

  const listings = await getUserListings(user._id.toString());

  return (
    <div className="px-space-7 py-space-8">
      {/* Profile header */}
      <div className="flex items-start gap-space-5 mb-space-8">
        <Avatar name={user.name} image={user.image} size="lg" />
        <div>
          <h1 className="font-display text-h2">{user.name}</h1>
          <p className="text-small text-text-secondary">{user.email}</p>
          {user.unitNumber && (
            <p className="text-caption uppercase tracking-[1px] text-text-tertiary mt-space-1">
              Unit {user.unitNumber}
              {user.floor && ` · Floor ${user.floor}`}
            </p>
          )}
          {user.role === "resident" && (
            <Badge variant="success" className="mt-space-2">
              Verified Resident
            </Badge>
          )}
        </div>
      </div>

      {/* My listings */}
      <h2 className="font-display text-h3 mb-space-4">My Listings</h2>
      {listings.length > 0 ? (
        <div className="grid grid-cols-1 tablet:grid-cols-2 desktop:grid-cols-3 gap-space-5">
          {listings.map((listing: any) => (
            <div key={listing._id} className="relative">
              <ListingCard listing={{ ...listing, author: user }} />
              <div className="flex gap-space-2 mt-space-2">
                <Link
                  href={`/new?edit=${listing._id}`}
                  className="text-caption text-text-secondary underline underline-offset-3"
                >
                  Edit
                </Link>
                {listing.status === "active" && (
                  <span className="text-caption text-semantic-success">● Active</span>
                )}
                {listing.status === "sold" && (
                  <span className="text-caption text-text-tertiary">Sold</span>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-body text-text-secondary">No listings yet.</p>
      )}
    </div>
  );
}
```

- [ ] **Step 3: Write Saved Listings page**

Create `src/app/saved/page.tsx`:
```typescript
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getSavedListings } from "@/lib/actions/user-actions";
import { ListingGrid } from "@/components/listing/listing-grid";
import { EmptyState } from "@/components/ui/empty-state";

export default async function SavedPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/signin");

  const listings = await getSavedListings();

  return (
    <div>
      <div className="px-space-7 pt-space-8">
        <h1 className="font-display text-[40px] leading-[1.05]">Saved</h1>
        <p className="text-body text-text-secondary mt-space-2">
          Listings you&apos;ve saved for later
        </p>
      </div>

      {listings.length > 0 ? (
        <ListingGrid listings={listings} />
      ) : (
        <EmptyState
          title="Nothing saved yet"
          description="Browse housing or marketplace listings and save the ones you like."
        />
      )}
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add user profile, saved listings, favorites toggle"
```

---

## Task 13: Auth Pages + Registration + Invite Codes

**Files:**
- Create: `src/app/auth/signin/page.tsx`, `src/app/auth/register/page.tsx`, `src/lib/actions/auth-actions.ts`

- [ ] **Step 1: Write auth server actions**

Create `src/lib/actions/auth-actions.ts`:
```typescript
"use server";

import { connectDB } from "@/lib/db/connect";
import { User } from "@/lib/db/models/user";
import { InviteCode } from "@/lib/db/models/invite-code";

export async function validateInviteCode(code: string): Promise<boolean> {
  await connectDB();
  const invite = await InviteCode.findOne({ code: code.toUpperCase(), active: true });
  if (!invite) return false;
  if (invite.expiresAt && invite.expiresAt < new Date()) return false;
  if (invite.maxUses && invite.usedBy.length >= invite.maxUses) return false;
  return true;
}

export async function completeRegistration(
  email: string,
  data: {
    role: "resident" | "browser";
    unitNumber?: string;
    floor?: number;
    phone?: string;
    inviteCode?: string;
    residentSince?: Date;
  }
) {
  await connectDB();

  if (data.role === "resident" && data.inviteCode) {
    const invite = await InviteCode.findOne({
      code: data.inviteCode.toUpperCase(),
      active: true,
    });
    if (!invite) throw new Error("Invalid invite code");

    const user = await User.findOneAndUpdate(
      { email },
      {
        role: "resident",
        unitNumber: data.unitNumber,
        floor: data.floor,
        phone: data.phone,
        inviteCode: data.inviteCode.toUpperCase(),
        residentSince: data.residentSince ?? new Date(),
      },
      { new: true }
    );

    if (user) {
      invite.usedBy.push(user._id);
      await invite.save();
    }

    return user ? JSON.parse(JSON.stringify(user)) : null;
  }

  // Browser role — just update
  const user = await User.findOneAndUpdate(
    { email },
    { role: "browser" },
    { new: true }
  );

  return user ? JSON.parse(JSON.stringify(user)) : null;
}
```

- [ ] **Step 2: Write Sign In page**

Create `src/app/auth/signin/page.tsx`:
```typescript
"use client";

import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";

export default function SignInPage() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="text-center max-w-sm">
        <h1 className="font-display text-h1 mb-space-2">Welcome</h1>
        <p className="text-body text-text-secondary mb-space-8">
          Sign in to save listings, post your own, and connect with Lorenzo residents.
        </p>
        <Button
          onClick={() => signIn("google", { callbackUrl: "/auth/register" })}
          className="w-full mb-space-3"
        >
          Continue with Google
        </Button>
        <p className="text-caption text-text-tertiary mt-space-4">
          By signing in, you agree to our community guidelines.
        </p>
      </div>
    </div>
  );
}
```

- [ ] **Step 3: Write Registration page**

Create `src/app/auth/register/page.tsx`:
```typescript
"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { validateInviteCode, completeRegistration } from "@/lib/actions/auth-actions";

type Step = "role" | "resident-details";

export default function RegisterPage() {
  const { data: session } = useSession();
  const router = useRouter();
  const [step, setStep] = useState<Step>("role");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [inviteCode, setInviteCode] = useState("");
  const [unitNumber, setUnitNumber] = useState("");
  const [floor, setFloor] = useState("");
  const [phone, setPhone] = useState("");

  if (!session?.user?.email) {
    router.push("/auth/signin");
    return null;
  }

  const handleBrowser = async () => {
    setSubmitting(true);
    await completeRegistration(session.user!.email!, { role: "browser" });
    router.push("/");
  };

  const handleResident = async () => {
    setError("");
    setSubmitting(true);

    const valid = await validateInviteCode(inviteCode);
    if (!valid) {
      setError("Invalid or expired invite code.");
      setSubmitting(false);
      return;
    }

    await completeRegistration(session.user!.email!, {
      role: "resident",
      inviteCode,
      unitNumber,
      floor: floor ? Number(floor) : undefined,
      phone,
    });

    router.push("/claim");
  };

  if (step === "role") {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="max-w-md w-full">
          <h1 className="font-display text-h1 mb-space-2 text-center">Join Lorenzo</h1>
          <p className="text-body text-text-secondary text-center mb-space-8">
            How would you like to use the marketplace?
          </p>
          <div className="space-y-space-3">
            <button
              onClick={() => setStep("resident-details")}
              className="w-full p-space-6 border border-border-default text-left hover:shadow-md transition-all"
            >
              <div className="font-display text-h3 mb-space-1">I live at Lorenzo</div>
              <div className="text-small text-text-secondary">
                Post listings, manage your profile, and connect with neighbors. Requires an invite code.
              </div>
            </button>
            <button
              onClick={handleBrowser}
              disabled={submitting}
              className="w-full p-space-6 border border-border-default text-left hover:shadow-md transition-all"
            >
              <div className="font-display text-h3 mb-space-1">I&apos;m looking for housing</div>
              <div className="text-small text-text-secondary">
                Browse listings, save favorites, and contact residents via WhatsApp.
              </div>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[60vh] flex items-center justify-center">
      <div className="max-w-sm w-full">
        <h1 className="font-display text-h1 mb-space-2">Resident Details</h1>
        <p className="text-body text-text-secondary mb-space-6">
          Verify your residency to start posting listings.
        </p>

        <div className="space-y-space-4">
          <Input label="Invite Code" value={inviteCode} onChange={(e) => setInviteCode(e.target.value)} placeholder="e.g. LORENZO-2026" />
          <Input label="Unit Number" value={unitNumber} onChange={(e) => setUnitNumber(e.target.value)} placeholder="e.g. 612" />
          <Input label="Floor" type="number" value={floor} onChange={(e) => setFloor(e.target.value)} placeholder="e.g. 6" />
          <Input label="Phone (for WhatsApp)" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+1 213-555-0123" />
        </div>

        {error && <p className="text-small text-semantic-error mt-space-3">{error}</p>}

        <div className="flex gap-space-3 mt-space-6">
          <Button variant="secondary" onClick={() => setStep("role")}>Back</Button>
          <Button onClick={handleResident} disabled={submitting || !inviteCode || !unitNumber}>
            {submitting ? "Verifying..." : "Complete Registration"}
          </Button>
        </div>
      </div>
    </div>
  );
}
```

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add auth pages — sign in, registration with invite codes"
```

---

## Task 14: Claim Flow

**Files:**
- Create: `src/lib/actions/claim-actions.ts`, `src/app/claim/page.tsx`

- [ ] **Step 1: Write claim server actions**

Create `src/lib/actions/claim-actions.ts`:
```typescript
"use server";

import { connectDB } from "@/lib/db/connect";
import { Listing } from "@/lib/db/models/listing";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { revalidatePath } from "next/cache";

export async function getUnclaimedMatches() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return [];

  await connectDB();
  const user = session.user as any;

  const matches = await Listing.find({
    isClaimed: false,
    status: "active",
    $or: [
      { originalPosterPhone: user.phone },
      { originalPosterName: { $regex: new RegExp(user.name?.split(" ")[0] ?? "", "i") } },
    ],
  }).lean();

  return JSON.parse(JSON.stringify(matches));
}

export async function claimListing(listingId: string) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return;

  await connectDB();
  const userId = (session.user as any).id;

  await Listing.findByIdAndUpdate(listingId, {
    author: userId,
    isClaimed: true,
  });

  revalidatePath("/claim");
  revalidatePath("/profile");
}

export async function dismissClaim(listingId: string) {
  // For now, just mark as claimed with no author change
  // In practice, this would add to a "dismissed" list per user
}
```

- [ ] **Step 2: Write Claim page**

Create `src/app/claim/page.tsx`:
```typescript
import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth/auth-options";
import { getUnclaimedMatches } from "@/lib/actions/claim-actions";
import { ClaimList } from "./claim-list";

export default async function ClaimPage() {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect("/auth/signin");
  if ((session.user as any).role !== "resident") redirect("/");

  const matches = await getUnclaimedMatches();

  if (matches.length === 0) redirect("/");

  return (
    <div className="px-space-7 py-space-8 max-w-[700px] mx-auto">
      <h1 className="font-display text-h1 mb-space-2">Claim Your Listings</h1>
      <p className="text-body text-text-secondary mb-space-8">
        We found listings from the WhatsApp group that might be yours. Claim them to manage them from your profile.
      </p>
      <ClaimList matches={matches} />
    </div>
  );
}
```

Create `src/app/claim/claim-list.tsx`:
```typescript
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { claimListing } from "@/lib/actions/claim-actions";
import { formatPrice } from "@/lib/utils";

interface ClaimListProps {
  matches: any[];
}

export function ClaimList({ matches }: ClaimListProps) {
  const router = useRouter();
  const [dismissed, setDismissed] = useState<Set<string>>(new Set());
  const [claiming, setClaiming] = useState<string | null>(null);

  const visible = matches.filter((m) => !dismissed.has(m._id));

  const handleClaim = async (id: string) => {
    setClaiming(id);
    await claimListing(id);
    setClaiming(null);
    setDismissed((prev) => new Set(prev).add(id));
  };

  const handleDismiss = (id: string) => {
    setDismissed((prev) => new Set(prev).add(id));
  };

  if (visible.length === 0) {
    router.push("/");
    return null;
  }

  return (
    <div className="space-y-space-4">
      {visible.map((listing) => (
        <div key={listing._id} className="border border-border-default p-space-5">
          <div className="flex justify-between items-start mb-space-3">
            <div>
              <h3 className="font-display text-h3">{listing.title}</h3>
              <p className="text-small text-text-secondary mt-space-1">
                {listing.type === "housing" && listing.housing
                  ? `${listing.housing.category} · ${formatPrice(listing.housing.rent)}/mo`
                  : listing.item
                  ? `${listing.item.category} · ${listing.item.price === 0 ? "Free" : formatPrice(listing.item.price)}`
                  : ""}
              </p>
            </div>
            {listing.originalPosterName && (
              <Badge variant="outline">{listing.originalPosterName}</Badge>
            )}
          </div>
          {listing.description && (
            <p className="text-small text-text-tertiary mb-space-4 line-clamp-2">
              {listing.description}
            </p>
          )}
          <div className="flex gap-space-3">
            <Button onClick={() => handleClaim(listing._id)} disabled={claiming === listing._id}>
              {claiming === listing._id ? "Claiming..." : "Claim This Listing"}
            </Button>
            <Button variant="secondary" onClick={() => handleDismiss(listing._id)}>
              Not Mine
            </Button>
          </div>
        </div>
      ))}
    </div>
  );
}
```

- [ ] **Step 3: Commit**

```bash
git add -A
git commit -m "feat: add claim flow for pre-populated listings"
```

---

## Task 15: WhatsApp Chat Seed Script

**Files:**
- Create: `scripts/seed-from-chat.ts`

- [ ] **Step 1: Write the chat parser and seeder**

Create `scripts/seed-from-chat.ts` — a Node.js script that:
1. Reads `_chat.txt`
2. Parses WhatsApp messages (format: `[DD/MM/YY, HH:MM:SS] Name: Message`)
3. Extracts housing listings (regex for rent amounts, "sublease", "lease transfer", bed/bath patterns)
4. Extracts item listings (regex for "selling", "move out sale", prices)
5. Creates Listing documents with `author: null`, `isClaimed: false`, and `originalPosterName`/`originalPosterPhone`
6. Connects to MongoDB and inserts

- [ ] **Step 2: Add seed script to package.json**

```json
"seed": "npx tsx scripts/seed-from-chat.ts"
```

- [ ] **Step 3: Test the seed script**

```bash
npm run seed
```

Expected: Script runs, parses chat, prints count of extracted listings, inserts into MongoDB.

- [ ] **Step 4: Commit**

```bash
git add -A
git commit -m "feat: add WhatsApp chat parser and database seeder"
```

---

## Task 16: Open Source Polish

**Files:**
- Modify: `README.md`, `LICENSE`
- Create: `CONTRIBUTING.md`

- [ ] **Step 1: Write comprehensive README.md**

Include: project description, screenshot placeholder, tech stack, local setup instructions, environment variables guide, project structure overview, how to contribute link, license.

- [ ] **Step 2: Write CONTRIBUTING.md**

Include: how to fork, setup, create a branch, make changes, run tests, submit a PR. Code style guidelines (follow existing patterns, use design tokens, no hardcoded values). Issue labels explained.

- [ ] **Step 3: Verify LICENSE is MIT**

Confirm the existing LICENSE file has MIT license text.

- [ ] **Step 4: Add GitHub issue templates**

Create `.github/ISSUE_TEMPLATE/bug_report.md` and `.github/ISSUE_TEMPLATE/feature_request.md`.

- [ ] **Step 5: Final verification**

```bash
npm run build
npm run test
```

Expected: Build succeeds, all tests pass.

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "docs: add README, CONTRIBUTING, issue templates for open source launch"
```

---

## Task 17: End-to-End Smoke Test

- [ ] **Step 1: Run the seed script to populate test data**

```bash
npm run seed
```

- [ ] **Step 2: Start dev server and verify all pages**

```bash
npm run dev
```

Verify each route:
- `/` — Housing browse with seeded listings, filters work, density toggle works
- `/listing/[id]` — Detail page renders with photo gallery, seller card, WhatsApp button
- `/marketplace` — Item browse page renders
- `/auth/signin` — Sign in page renders
- `/new` — Redirects to sign in (not authenticated)
- `/saved` — Redirects to sign in
- `/profile` — Redirects to sign in

- [ ] **Step 3: Test auth flow (requires Google OAuth credentials)**

Sign in with Google → complete registration → create a listing → verify it appears on browse → view detail → save it → check saved page → check profile page.

- [ ] **Step 4: Production build check**

```bash
npm run build
```

Expected: No build errors. All pages compile.

- [ ] **Step 5: Commit any final fixes**

```bash
git add -A
git commit -m "fix: address issues found during smoke testing"
```
