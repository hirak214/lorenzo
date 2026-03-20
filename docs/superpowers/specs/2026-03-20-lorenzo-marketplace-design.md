# Lorenzo Marketplace — Design Specification

**Date:** 2026-03-20
**Author:** Hirak Desai
**Status:** Draft

## Overview

A community marketplace for Lorenzo Housing (325 W Adams Blvd, Los Angeles) that replaces the WhatsApp group chat currently used for subletting apartments, selling furniture, and finding roommates. The app serves ~80 residents and is open for public browsing to attract incoming tenants.

### Problem

The WhatsApp group has ~7,400 messages over 5.5 months. 75% are housing listings (sublease, lease transfer, roommate search), 20% are item sales (furniture, electronics, move-out sales). The #1 pain point is relentless reposting — single listings reposted 10-20+ times because posts get buried. No search, no filters, no status tracking, no categorization, images lost in chat, spam pollution.

### Solution

A responsive web marketplace with housing as the hero experience and items as a secondary section. Two-tier access: verified residents can post, anyone can browse and contact via WhatsApp. Pre-populated with listings extracted from the last 2 weeks of chat data for launch hype.

### Design Philosophy

Designed to look like nothing else in the marketplace category. Inspired by editorial fashion magazines (SSENSE), high-end auction houses (Christie's), and luxury retail (Aesop, The Row) — not Airbnb, Zillow, or Facebook Marketplace. Every common marketplace pattern was studied and consciously rejected.

**Core principles:**
1. **Trust Through Identity** — every listing shows who posted it: name, unit, floor, residency date. The building IS the trust layer.
2. **Sharp by Default** — 0px border radius on cards and containers. Not a generic SaaS product.
3. **Warm, Not Sterile** — cream backgrounds, warm near-black text, brass accents. Feels like a physical space.
4. **One Action Per Moment** — ruthless CTA hierarchy. One primary action per page.

---

## Tech Stack

| Layer | Technology | Notes |
|---|---|---|
| Framework | Next.js 14+ (App Router) | TypeScript, Server Components + Server Actions |
| Database | MongoDB Atlas | Free tier (512 MB), Mongoose ODM |
| Image Hosting | Uploadthing | Free tier (2 GB) |
| Authentication | NextAuth.js | Google OAuth (Apple OAuth optional, requires $99/yr dev account) |
| Hosting | Vercel | Free tier, zero-config deployment |
| Total Cost | **$0** | All services on free tier (Apple OAuth adds $99/yr if enabled) |

### Architecture

- **Monolith**: single Next.js project, no separate backend
- **Server Actions** for all mutations (create listing, toggle favorite, update profile)
- **Server Components** for all reads (listing pages, browse, profile)
- **API Routes** only where external access is needed (Uploadthing webhook, NextAuth callbacks)
- **Open source**: MIT license, contributor-friendly setup with `.env.example` (no Docker required — uses MongoDB Atlas free tier for local dev)

---

## Design Token System

### Color Palette — "Warm Limestone"

Inspired by USC's architectural heritage: limestone, brick, brass hardware.

#### Surface
| Token | Value | Usage |
|---|---|---|
| `surface-primary` | `#F5F0E8` | Page background |
| `surface-elevated` | `#EDE7DC` | Cards at rest, seller cards, sidebar |
| `surface-sunken` | `#E5DFD5` | Hover backgrounds, active filters |
| `surface-overlay` | `rgba(44, 36, 32, 0.6)` | Modal overlays, image overlays |

#### Text
| Token | Value | Usage |
|---|---|---|
| `text-primary` | `#2C2420` | Headings, primary content |
| `text-secondary` | `rgba(44, 36, 32, 0.55)` | Body text, descriptions |
| `text-tertiary` | `rgba(44, 36, 32, 0.35)` | Captions, labels, metadata |
| `text-inverse` | `#F5F0E8` | Text on dark backgrounds |

#### Accent
| Token | Value | Usage |
|---|---|---|
| `accent-cardinal` | `#8B1A1A` | Primary accent, CTAs, price, active states |
| `accent-cardinal-hover` | `#6D1414` | Hover state for primary accent |
| `accent-brass` | `#C9A96E` | Secondary accent, avatars, lease transfer badges |
| `accent-brass-muted` | `rgba(201, 169, 110, 0.2)` | Avatar backgrounds, subtle highlights |

#### Semantic
| Token | Value | Usage |
|---|---|---|
| `semantic-success` | `#3A6B4A` | Verified status, furnished, available |
| `semantic-warning` | `#B8860B` | Expiring soon, negotiable |
| `semantic-error` | `#9B2C2C` | Error states, report |
| `semantic-info` | `#4A6B8A` | Informational notices |

#### Borders
| Token | Value | Usage |
|---|---|---|
| `border-subtle` | `rgba(44, 36, 32, 0.08)` | Card borders, dividers |
| `border-default` | `rgba(44, 36, 32, 0.15)` | Filter buttons, inputs |
| `border-strong` | `rgba(44, 36, 32, 0.3)` | Hover states, active borders |

### Typography

| Role | Font | Size | Weight | Line Height | Tracking |
|---|---|---|---|---|---|
| Display | DM Serif Display | 48px | 400 | 1.05 | - |
| H1 | DM Serif Display | 36px | 400 | 1.1 | - |
| H2 | DM Serif Display | 28px | 400 | 1.15 | - |
| H3 | DM Serif Display | 22px | 400 | 1.2 | - |
| H4 | DM Sans | 16px | 500 | 1.4 | - |
| Body | DM Sans | 14px | 400 | 1.7 | - |
| Small | DM Sans | 12px | 400 | 1.5 | - |
| Caption | DM Sans | 10px | 400 | 1.4 | 2px, uppercase |
| Price | DM Sans | 24px | 500 | 1.1 | - |

### Spacing (4px base grid)

| Token | Value |
|---|---|
| `space-1` | 4px |
| `space-2` | 8px |
| `space-3` | 12px |
| `space-4` | 16px |
| `space-5` | 24px |
| `space-6` | 32px |
| `space-7` | 40px |
| `space-8` | 48px |
| `space-10` | 64px |
| `space-12` | 80px |
| `space-16` | 128px |

### Elevation (3-level shadow system)

| Level | Value | Usage |
|---|---|---|
| `shadow-sm` | `0 1px 2px rgba(44, 36, 32, 0.04)` | Cards at rest |
| `shadow-md` | `0 4px 12px rgba(44, 36, 32, 0.06)` | Cards on hover |
| `shadow-lg` | `0 12px 40px rgba(44, 36, 32, 0.1)` | Modals, dropdowns, FAB |

### Border Radius

| Token | Value | Usage |
|---|---|---|
| `radius-none` | 0px | Cards, containers, buttons (default) |
| `radius-sm` | 2px | Badges, small tags |
| `radius-md` | 4px | Inputs, search bar |
| `radius-lg` | 8px | Image thumbnails |

---

## Data Model

### Users Collection

```typescript
interface User {
  _id: ObjectId
  name: string
  email: string               // unique, from OAuth
  image?: string              // OAuth profile pic
  role: 'resident' | 'browser'
  unitNumber?: string         // residents only (e.g. "612")
  floor?: number              // derived or entered
  phone?: string              // for WhatsApp deep-link
  inviteCode?: string         // the code used to register
  residentSince?: Date        // when they moved in
  favorites: ObjectId[]       // refs to Listings
  createdAt: Date
  updatedAt: Date
}
```

### Listings Collection

```typescript
interface Listing {
  _id: ObjectId
  author: ObjectId | null     // ref → User, null for pre-populated unclaimed listings
  type: 'housing' | 'item'
  status: 'active' | 'sold' | 'removed'
  title: string
  description: string
  images: string[]            // Uploadthing URLs, max 2MB per image (client-side compressed)

  // Pre-population fields
  isClaimed: boolean          // false for pre-populated listings awaiting claim
  originalPosterName?: string // from chat parse, used for claim matching
  originalPosterPhone?: string // from chat parse, used for claim matching

  // Housing-specific
  housing?: {
    category: 'sublease' | 'lease-transfer' | 'roommate-search'
    spotType: 'private' | 'shared' | 'hall'
    bedrooms: number          // e.g. 3
    bathrooms: number         // e.g. 3
    rent: number
    utilitiesIncluded: boolean
    negotiable: boolean
    gender: 'male' | 'female' | 'any'
    dietary: 'vegetarian' | 'non-vegetarian' | 'any'
    furnished: boolean
    floor: number
    startDate: Date
    endDate: Date
    parking?: {
      available: boolean
      type: 'fixed' | 'tandem' | 'none'
      level?: string          // e.g. "B1", "B2"
      costPerMonth?: number
    }
    amenities: string[]       // predefined enum, see Building Amenities below
  }

  // Item-specific
  item?: {
    category: 'furniture' | 'electronics' | 'clothing' | 'kitchen' | 'books' | 'free-stuff' | 'other'
    price: number             // 0 for free
    condition: 'new' | 'like-new' | 'good' | 'fair'
    pickupFloor?: number
  }

  createdAt: Date
  updatedAt: Date
}
```

### InviteCodes Collection

```typescript
interface InviteCode {
  _id: ObjectId
  code: string                // unique, e.g. "LORENZO-2026"
  createdBy: ObjectId         // ref → User (admin)
  usedBy: ObjectId[]          // users who used this code
  maxUses?: number            // null = unlimited
  expiresAt?: Date
  active: boolean
}
```

---

## Pages & Routes

### Page Map

| Route | Page | Auth Required | Description |
|---|---|---|---|
| `/` | Housing Browse | No | Landing page, hero experience |
| `/listing/[id]` | Listing Detail | No | Full listing with seller card + CTA |
| `/marketplace` | Marketplace Browse | No | Item listings (simpler grid) |
| `/saved` | Saved Listings | Yes | Favorited listings, tabbed Housing/Items |
| `/profile` | User Profile | Yes | Name, unit, listings, edit controls |
| `/profile/[id]` | Public Profile | No | Other user's listings and info |
| `/new` | Create Listing | Resident | Step-by-step listing creation |
| `/new?type=housing` | Create Housing | Resident | Housing-specific fields |
| `/new?type=item` | Create Item | Resident | Item-specific fields |
| `/auth/signin` | Sign In | No | Google/Apple OAuth |
| `/auth/register` | Register | No | Role selection + invite code |
| `/claim` | Claim Listing | Resident | Pre-populated listing claim flow |

### Navigation

**Desktop:** Sticky top nav with:
- Logo ("Lorenzo") + address
- Section links: Housing, Marketplace, Saved
- Search bar (expands on focus from 220px to 320px)
- "+ New Listing" button (residents only)
- Avatar/profile

**Mobile:**
- Simplified header with logo + avatar
- Bottom nav: Housing, Market, Saved, Profile
- FAB (floating action button) for "+ New Listing"

---

## Housing Browse Page (Landing)

### Layout
- **Desktop:** 3-column card grid, max-width 1280px
- **Mobile:** Single-column stacked cards

### Header
- Page title: "Housing" (DM Serif Display, 40px)
- Subtitle: "Find your next home at Lorenzo"
- Active listing count

### Filters

**Category tabs** (text links with underline, not pills):
- All | Sublease | Lease Transfer | Roommate Search

**Secondary filters** (minimal bordered buttons):
- Price range | Gender | Room Type | Move-in Date | Dietary | Parking

**Density toggle** (desktop only):
- Comfortable (3 columns, larger cards) / Compact (4 columns, smaller cards)
- Persists to localStorage

### Listing Cards

Each card contains:
1. **Photo** with category badge overlay (bottom-left) and save icon (top-right)
2. **Title** (DM Serif Display) + **Price** (DM Sans, cardinal accent) on same row
3. **Meta line:** bedrooms/bathrooms · floor · gender
4. **Tags:** furnished, utilities, date range (uppercase, surface-elevated background)
5. **Seller strip** (trust layer): avatar initial, name, unit number, "Verified" badge

### Loading States
- Skeleton screens that exactly match card layout (shimmer animation)
- Skeletons fade in opacity (0.7 → 0.5 → 0.3) for depth

### Empty States
- "No listings match your filters" with suggestion to broaden search
- Show trending categories when no results

### Search
- Input expands on focus (220px → 320px on desktop)
- Searches title, description, and key fields
- Uses MongoDB `$text` index on title + description for server-side search
- Debounced 300ms client-side before firing server query
- At current scale (~500 max listings), full-page data fetch with client-side filtering is acceptable as a simpler alternative

### Pagination
- At current scale (<500 listings), all active listings are loaded in a single server fetch
- Client-side filtering and sorting on the loaded data
- If listings exceed 500, switch to cursor-based pagination with 24 items per page and a "Load more" button (not infinite scroll)

---

## Listing Detail Page

### Layout
- **Desktop:** 2-column — content left (with right border), sidebar right (380px)
- **Mobile:** Single column, seller card after price

### Photo Gallery
- **Desktop:** 2:1 grid (main photo + 2 side thumbnails), "+N photos" overlay
- **Mobile:** Swipeable carousel with dot indicators and photo count

### Content (Left Column / Top on Mobile)

1. **Badge row:** Listing type, furnished status, utilities
2. **Title:** DM Serif Display, 36px
3. **Subtitle:** bedrooms/bathrooms · floor · view
4. **Price row:** Price (32px, cardinal) + "Negotiable" tag if applicable
5. **Detail grid** (2-column):
   - Room Type, Layout, Gender, Dietary, Move-in, Move-out, Floor, Parking
6. **Description:** Natural language, personality allowed
7. **Building amenities:** 2-column list with brass dot indicators

### Sidebar (Right Column / Inline on Mobile)

1. **Seller card** (above the fold):
   - Avatar, name, unit, floor, "Resident since [date]"
   - Verification badge with explanation: "Identity confirmed via building invite code and Google account"
   - Stats: Listed [N days ago], Active Listings count

2. **CTA block:**
   - Primary: "Contact on WhatsApp" (WhatsApp green `#25D366`)
   - Hint text: "Opens WhatsApp with a pre-filled message about this listing"
   - Secondary: "Save Listing"

3. **Safety note** (green left-border):
   - "All listings are posted by verified Lorenzo residents. Meet in common areas for exchanges. Never send money before seeing the item or apartment in person."

4. **Listing meta:**
   - Posted date, Listing ID, "Report this listing"

### WhatsApp Deep Link

```
https://wa.me/{phone}?text=Hi%20{name},%20I'm%20interested%20in%20your%20{title}%20listing%20on%20Lorenzo%20Marketplace%20(ID:%20{listingId})
```

---

## Marketplace Browse Page

Simpler version of housing browse for items/furniture.

### Differences from Housing
- **Categories:** Furniture, Electronics, Clothing, Kitchen/Home, Books, Free Stuff, Other
- **Card layout:** Image + title + price + condition + pickup floor
- **Filters:** Category, price range, condition, free items only
- **No** gender, dietary, date range, bedrooms/bathrooms, or parking filters
- "Free Stuff" is a first-class filter with prominent placement

---

## Create Listing Flow

### Step 1: Type Selection
- Housing or Item? (two large cards to choose)

### Step 2: Photos
- Drag/drop or camera upload via Uploadthing
- Up to 8 photos for housing, 5 for items
- First photo = hero/thumbnail
- Reorder by drag

### Step 3: Details (type-specific)

**Housing fields:**
- Category (sublease / lease transfer / roommate search)
- Spot type (private / shared / hall)
- Bedrooms + Bathrooms (number inputs)
- Monthly rent + utilities included toggle + negotiable toggle
- Gender preference
- Dietary preference
- Furnished toggle
- Floor number
- Start date + end date
- Parking (available toggle → type → level → cost)
- Description (textarea)

**Item fields:**
- Category dropdown
- Price (with "Free" toggle)
- Condition (new / like-new / good / fair)
- Pickup floor
- Description

### Step 4: Preview + Publish
- Full preview matching the listing detail layout
- Edit buttons to go back to any step
- "Publish" button

### Image Upload Constraints
- Max 2 MB per image (client-side compression before upload using browser Canvas API)
- Accepted formats: JPEG, PNG, WebP
- Uploadthing generates optimized thumbnails automatically
- Budget: ~80 users × ~3 listings × ~5 images × ~1 MB = ~1.2 GB, within 2 GB free tier

---

## Edit Listing Flow

- Route: `/new?edit=[listingId]` — reuses the Create Listing page with pre-filled data
- Only the listing author can edit (server-side check)
- All fields are editable post-publish except `type` (housing vs. item)
- Photos can be added, removed, and reordered
- Changes take effect immediately on save (no re-approval)
- "Mark as Sold" and "Remove Listing" are available on the edit page and on the profile page
- Editing updates `updatedAt` but does not change `createdAt` or the listing's position in browse order

### Listing Status State Machine

```
active → sold       (author marks manually via edit page or profile)
active → removed    (author removes listing)
unclaimed (active, isClaimed: false) → active (resident claims it, author is set)
unclaimed (active, isClaimed: false) → removed (auto-removed after 30 days if unclaimed)
```

- There is no "expired" status. Listings stay active until the author acts. Auto-expiration is a v2 feature.
- "sold" is used for both housing (lease taken) and items (sold/given away).
- "removed" means the author deleted it. Not shown in browse, but preserved in DB.

---

## User Profile

### Own Profile
- Avatar (from OAuth), name, email
- Unit number, floor (editable)
- Phone number for WhatsApp (editable)
- "My Listings" section with edit/mark-as-sold/delete controls
- Saved listings tab
- Sign out

### Public Profile
- Avatar, name, unit, floor, residency date
- Verification badge
- Their active listings
- No edit controls visible

---

## Authentication Flow

### Sign In
1. User clicks "Sign in" → Google or Apple OAuth
2. If new user → redirect to `/auth/register`
3. If existing user → redirect to last page

### Registration
1. OAuth completes → user sees role selection:
   - **"I live at Lorenzo"** → enters invite code + unit number + floor + phone
   - **"I'm looking for housing"** → browser role, no code needed
2. If invite code valid → resident role, full access
3. If no code → browser role, can browse + save + contact, cannot post

### Claim Flow (Launch)
1. Resident signs up with unit number and phone
2. App queries listings where `isClaimed: false` and matches `originalPosterName` (fuzzy) or `originalPosterPhone` (exact)
3. If match(es) found → redirect to `/claim` page
4. `/claim` page shows a list of potential matches with listing previews
5. User can "Claim" (sets `author` to their user ID, `isClaimed: true`) or "Not Mine" (dismisses)
6. If multiple matches, user can claim individually
7. If no matches → redirect to home, no claim page shown
8. Unclaimed listings are auto-removed after 30 days

---

## Pre-Population Strategy (Launch)

Parse the last 2 weeks of WhatsApp chat data to seed the database:

1. Extract housing listings with: title, rent, room type, bedrooms/bathrooms, gender, dates, floor, contact info
2. Extract item listings with: item name, price, condition
3. Create "unclaimed" listings with `status: 'active'`, `author: null`, and `isClaimed: false`
4. When residents sign up, match by name/phone/unit and prompt to claim
5. WhatsApp launch message: "Everything posted in the last 2 weeks is already live on Lorenzo Marketplace. Sign up to claim your listing and manage it."

---

## Open Source Requirements

### Repository Structure
```
lorenzo/
├── .env.example              # Template with placeholder values
├── .gitignore                # Includes .env.local, .superpowers/
├── LICENSE                   # MIT
├── README.md                 # Setup, contributing, architecture
├── CONTRIBUTING.md           # How to contribute
├── package.json
├── tsconfig.json
├── next.config.ts
├── tailwind.config.ts        # Custom tokens (NOT default Tailwind)
├── src/
│   ├── app/                  # Next.js App Router pages
│   │   ├── layout.tsx
│   │   ├── page.tsx          # Housing browse (landing)
│   │   ├── listing/[id]/
│   │   ├── marketplace/
│   │   ├── saved/
│   │   ├── profile/
│   │   ├── new/
│   │   ├── auth/
│   │   └── api/              # Only webhooks + auth callbacks
│   ├── components/           # Shared UI components
│   │   ├── ui/               # Token-based primitives (Button, Input, Badge, Card)
│   │   ├── listing/          # Listing-specific components
│   │   ├── layout/           # Nav, Footer, etc.
│   │   └── profile/          # Profile components
│   ├── lib/
│   │   ├── db/
│   │   │   ├── connect.ts    # MongoDB connection
│   │   │   └── models/       # Mongoose models
│   │   ├── actions/          # Server Actions
│   │   ├── auth/             # NextAuth config
│   │   └── utils/            # Shared utilities
│   └── styles/
│       └── globals.css       # CSS custom properties (tokens)
├── scripts/
│   └── seed-from-chat.ts     # Parse WhatsApp chat → seed DB
└── docs/
    └── superpowers/specs/    # This spec
```

### Contributor Setup
1. Clone repo
2. Copy `.env.example` → `.env.local`, fill in own MongoDB/Uploadthing/OAuth credentials
3. `npm install`
4. `npm run dev`
5. No Docker required for basic development (MongoDB Atlas free tier)

### Issue Templates
- Bug report
- Feature request
- Listing type request (for new categories)

---

## Responsive Breakpoints

| Breakpoint | Value | Layout |
|---|---|---|
| Mobile | < 768px | Single column, bottom nav, FAB |
| Tablet | 768px – 1024px | 2-column card grid, top nav |
| Desktop | > 1024px | 3-column card grid (comfortable) or 4-column (compact), top nav |

Desktop nav collapses to a hamburger at 768px. The density toggle is only shown at the desktop breakpoint.

---

## Building Amenities (Predefined Enum)

These are the amenities available for housing listings. Users select from checkboxes, not free text:

`rooftop-pool`, `fitness-center`, `study-lounge`, `movie-theater`, `game-room`, `in-unit-washer-dryer`, `package-lockers`, `ev-charging`, `controlled-access`, `pet-friendly`, `bbq-area`, `bike-storage`, `courtyard`, `concierge`, `furnished-common-areas`

Displayed as human-readable labels with brass dot indicators on the listing detail page.

---

## Accessibility

- All interactive elements are keyboard-navigable with visible focus indicators using `accent-cardinal` outline
- Images require alt text (auto-generated placeholder: "[listing type] photo [n] of [total]", editable by author)
- Color contrast: `text-primary` (#2C2420) on `surface-primary` (#F5F0E8) passes WCAG AA (contrast ratio 13.4:1). `text-secondary` (55% opacity, ~3.4:1 ratio) is used only for body text at 14px+ where it pairs with adjacent primary-contrast headings — for critical standalone text, use `text-primary` instead. `text-tertiary` (35% opacity) is used only for supplementary labels that are always paired with higher-contrast text.
- Screen reader labels on all icon-only buttons (save, FAB, nav icons)
- Focus management: modals trap focus, closing returns focus to trigger element

---

## Non-Goals (v1)

These are explicitly deferred:
- "Looking for" demand-side posts
- "Make Offer" button
- Listing expiration and auto-bump
- Price drop notifications
- In-app messaging
- Native mobile apps
- Admin dashboard
- Analytics/metrics
- Payment processing
- Rating/review system
- Dark mode
- Response time / completed transaction metrics on seller card (requires in-app messaging or transaction tracking)

---

## Success Metrics

- **Adoption:** >50% of active WhatsApp group members create accounts within 2 weeks of launch
- **Listing migration:** >80% of current WhatsApp listings claimed by their authors
- **Reposting elimination:** WhatsApp group sees >60% reduction in listing posts within 1 month
- **Contact rate:** >30% of listing views result in a WhatsApp contact click
