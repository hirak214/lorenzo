/**
 * seed-from-chat.ts
 *
 * Parses a WhatsApp group chat export (_chat.txt) and seeds housing and item
 * listings into MongoDB.
 *
 * Usage:  npx tsx scripts/seed-from-chat.ts
 */

import * as fs from "fs";
import * as path from "path";
import * as dotenv from "dotenv";
import mongoose from "mongoose";

// ---------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------

dotenv.config({ path: path.resolve(process.cwd(), ".env.local") });

const MONGODB_URI = process.env.MONGODB_URI;
if (!MONGODB_URI) {
  console.error("ERROR: MONGODB_URI is not set in .env.local");
  process.exit(1);
}

// ---------------------------------------------------------------------------
// Minimal Listing schema (avoids importing Next.js-flavoured src paths)
// ---------------------------------------------------------------------------

interface ParsedListing {
  type: "housing" | "item";
  title: string;
  description: string;
  author: null;
  isClaimed: boolean;
  status: "active";
  originalPosterName: string;
  originalPosterPhone?: string;
  housing?: {
    category: "sublease" | "lease-transfer" | "roommate-search";
    spotType: "private" | "shared" | "hall";
    bedrooms: number;
    bathrooms: number;
    rent: number;
    utilitiesIncluded: boolean;
    negotiable: boolean;
    gender: "male" | "female" | "any";
    dietary: "vegetarian" | "non-vegetarian" | "any";
    furnished: boolean;
    floor?: number;
    startDate?: Date;
    endDate?: Date;
    amenities: string[];
  };
  item?: {
    category: "furniture" | "electronics" | "clothing" | "kitchen" | "books" | "free-stuff" | "other";
    price: number;
    condition: "good";
  };
}

// ---------------------------------------------------------------------------
// Mongoose model (defined inline so the script is self-contained)
// ---------------------------------------------------------------------------

const listingSchema = new mongoose.Schema(
  {
    author: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null },
    type: { type: String, enum: ["housing", "item"], required: true },
    status: { type: String, enum: ["active", "sold", "removed"], default: "active" },
    title: { type: String, required: true },
    description: { type: String, default: "" },
    images: [String],
    isClaimed: { type: Boolean, default: false },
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

const Listing =
  mongoose.models.Listing || mongoose.model("Listing", listingSchema);

// ---------------------------------------------------------------------------
// Chat parsing
// ---------------------------------------------------------------------------

interface ChatMessage {
  date: Date;
  sender: string;
  body: string;
}

/**
 * Parses a WhatsApp export file.
 *
 * Supported formats:
 *   iOS:     [DD/MM/YY, HH:MM:SS] Name: Message
 *   Android: DD/MM/YY, HH:MM - Name: Message
 */
function parseChatFile(filePath: string): ChatMessage[] {
  const raw = fs.readFileSync(filePath, "utf8");
  const lines = raw.split("\n");

  // iOS: lines beginning with "[DD/MM/YY,"
  const iosHeader = /^\[(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?::\d{2})?(?:\s*[AP]M)?)\]\s*([^:]+):\s*(.*)/;
  // Android: "DD/MM/YY, HH:MM - Name: Message"
  const androidHeader = /^(\d{1,2}\/\d{1,2}\/\d{2,4}),\s*(\d{1,2}:\d{2}(?:\s*[AP]M)?)\s*-\s*([^:]+):\s*(.*)/;

  const messages: ChatMessage[] = [];
  let current: ChatMessage | null = null;

  for (const line of lines) {
    // Strip Unicode direction marks and zero-width chars
    const clean = line.replace(/[\u200e\u200f\u202a-\u202e\ufeff]/g, "").trim();

    const iosMatch = clean.match(iosHeader);
    const androidMatch = !iosMatch && clean.match(androidHeader);
    const match = iosMatch || androidMatch;

    if (match) {
      if (current) messages.push(current);
      const [, datePart, timePart, sender, body] = match;
      const date = parseWhatsAppDate(datePart, timePart);
      current = { date, sender: sender.trim(), body };
    } else if (current) {
      // Continuation line
      current.body += "\n" + clean;
    }
  }
  if (current) messages.push(current);

  return messages;
}

function parseWhatsAppDate(datePart: string, timePart: string): Date {
  // datePart: DD/MM/YY or DD/MM/YYYY
  const [d, m, y] = datePart.split("/").map(Number);
  const fullYear = y < 100 ? 2000 + y : y;

  // timePart may include AM/PM or be 24h
  const timeStr = timePart.trim();
  const ampm = /([AP]M)$/i.exec(timeStr);
  let hours = 0;
  let minutes = 0;
  let seconds = 0;

  if (ampm) {
    const clean = timeStr.replace(/\s*[AP]M$/i, "");
    const parts = clean.split(":").map(Number);
    hours = parts[0];
    minutes = parts[1] ?? 0;
    seconds = parts[2] ?? 0;
    if (ampm[1].toUpperCase() === "PM" && hours < 12) hours += 12;
    if (ampm[1].toUpperCase() === "AM" && hours === 12) hours = 0;
  } else {
    const parts = timeStr.split(":").map(Number);
    hours = parts[0];
    minutes = parts[1] ?? 0;
    seconds = parts[2] ?? 0;
  }

  return new Date(fullYear, m - 1, d, hours, minutes, seconds);
}

// ---------------------------------------------------------------------------
// Extraction helpers
// ---------------------------------------------------------------------------

const HOUSING_KEYWORDS =
  /sublease|sub-?lease|lease.?transfer|roommate|room.?available|shared.?spot|private.?room|hall.?spot|bedroom.?available|apartment.?available|spot.?available/i;

const ITEM_KEYWORDS =
  /\b(selling|sell|move.?out.?sale|for.?sale|free\b|giving.?away)\b/i;

const PRICE_RE = /\$\s?(\d{1,3}(?:,\d{3})*(?:\.\d{1,2})?)/g;

function extractFirstPrice(text: string): number | undefined {
  PRICE_RE.lastIndex = 0;
  const m = PRICE_RE.exec(text);
  if (!m) return undefined;
  return parseFloat(m[1].replace(/,/g, ""));
}

function extractBedsBaths(text: string): { bedrooms: number; bathrooms: number } | undefined {
  // Patterns: 2B2B, 3Bed3Bath, 2 bed 2 bath, 2BR/2BA
  const m =
    text.match(/(\d)\s*[Bb](ed(?:room)?s?)?\s*[/\s]?\s*(\d)\s*[Bb](ath(?:room)?s?)?/) ||
    text.match(/(\d)[Bb](\d)[Bb]/);
  if (m) {
    return { bedrooms: parseInt(m[1]), bathrooms: parseInt(m[3] ?? m[2]) };
  }
  return undefined;
}

function extractGender(text: string): "male" | "female" | "any" {
  const lower = text.toLowerCase();
  const femaleOnly = /female.only|for.female|women.only|female.tenant|female.roommate/i.test(lower);
  const maleOnly = /male.only|for.male|men.only|male.tenant|male.roommate/i.test(lower);
  if (femaleOnly) return "female";
  if (maleOnly) return "male";
  return "any";
}

function extractSpotType(text: string): "private" | "shared" | "hall" {
  const lower = text.toLowerCase();
  if (/private.room|1 private|private bed/i.test(lower)) return "private";
  if (/hall.spot|hall bed/i.test(lower)) return "hall";
  return "shared";
}

function extractHousingCategory(
  text: string
): "sublease" | "lease-transfer" | "roommate-search" {
  if (/sub.?lease/i.test(text)) return "sublease";
  if (/lease.?transfer/i.test(text)) return "lease-transfer";
  return "roommate-search";
}

function extractPhone(text: string): string | undefined {
  // Match +1 US/international numbers and plain 10-digit numbers
  const m = text.match(/(\+?\d[\d\s\-().]{7,}\d)/);
  if (!m) return undefined;
  const digits = m[1].replace(/\D/g, "");
  if (digits.length >= 10) return m[1].trim();
  return undefined;
}

function extractFloor(text: string): number | undefined {
  const m = text.match(/(\d+)(?:st|nd|rd|th)?\s*floor/i);
  if (m) return parseInt(m[1]);
  return undefined;
}

function extractFurnished(text: string): boolean {
  return /\bfurnished\b/i.test(text) && !/\bun-?furnished\b/i.test(text);
}

function extractUtilities(text: string): boolean {
  return /utilities.included|all.util|util.incl/i.test(text);
}

function extractNegotiable(text: string): boolean {
  return /\bneg(?:otiable)?\b/i.test(text);
}

function extractDietary(text: string): "vegetarian" | "non-vegetarian" | "any" {
  if (/non.?veg/i.test(text)) return "non-vegetarian";
  if (/\bvegetarian\b/i.test(text)) return "vegetarian";
  return "any";
}

function extractItemCategory(
  text: string
): "furniture" | "electronics" | "clothing" | "kitchen" | "books" | "free-stuff" | "other" {
  const lower = text.toLowerCase();
  if (/\bfree\b|giving.away/i.test(lower)) return "free-stuff";
  if (/chair|desk|table|couch|sofa|bed|shelf|dresser|drawer|furniture/i.test(lower)) return "furniture";
  if (/laptop|computer|phone|monitor|keyboard|mouse|tv|television|electronic|cable|charger/i.test(lower)) return "electronics";
  if (/shirt|pants|jacket|clothes|clothing|shoes|dress/i.test(lower)) return "clothing";
  if (/pot|pan|plate|bowl|cup|utensil|kitchen|microwave|toaster/i.test(lower)) return "kitchen";
  if (/book|textbook|novel/i.test(lower)) return "books";
  return "other";
}

/** Derive a short title from the first meaningful line of the message */
function makeHousingTitle(msg: ChatMessage): string {
  const lines = msg.body.split("\n").map((l) => l.trim()).filter(Boolean);
  // Prefer the first non-emoji-only line
  for (const line of lines.slice(0, 4)) {
    const stripped = line.replace(/[\u{1F000}-\u{1FFFF}✨🏡🏠⭐💲📍🗓️📞💰✔️📩🌐🔥💡]/gu, "").trim();
    if (stripped.length > 10 && stripped.length < 120) return stripped.slice(0, 100);
  }
  return lines[0]?.slice(0, 100) ?? "Housing Listing";
}

function makeItemTitle(text: string): string {
  const m = text.match(/selling\s+(.{5,60})/i) || text.match(/for\s+sale[:\-\s]+(.{5,60})/i);
  if (m) return m[1].trim().replace(/\n[\s\S]*/, "");
  return text.split("\n")[0].slice(0, 80);
}

// ---------------------------------------------------------------------------
// Two-week window calculation
// ---------------------------------------------------------------------------

function twoWeeksAgo(): Date {
  const d = new Date();
  d.setDate(d.getDate() - 14);
  return d;
}

// ---------------------------------------------------------------------------
// Main extraction
// ---------------------------------------------------------------------------

function extractListings(messages: ChatMessage[]): ParsedListing[] {
  const cutoff = twoWeeksAgo();
  const recent = messages.filter((m) => m.date >= cutoff);

  const listings: ParsedListing[] = [];

  for (const msg of recent) {
    const body = msg.body;

    // Skip system messages
    if (
      /omitted|joined using|left|added|removed|message was deleted|You deleted/i.test(body) &&
      body.trim().split("\n").length === 1
    ) {
      continue;
    }

    const isHousing = HOUSING_KEYWORDS.test(body);
    const isItem = !isHousing && ITEM_KEYWORDS.test(body);

    if (!isHousing && !isItem) continue;

    const phone = extractPhone(body) ?? (
      /^\+?\d[\d\s\-().]{7,}\d$/.test(msg.sender) ? msg.sender : undefined
    );

    if (isHousing) {
      const bb = extractBedsBaths(body);
      const rent = extractFirstPrice(body);
      listings.push({
        type: "housing",
        title: makeHousingTitle(msg),
        description: body.slice(0, 2000),
        author: null,
        isClaimed: false,
        status: "active",
        originalPosterName: msg.sender,
        originalPosterPhone: phone,
        housing: {
          category: extractHousingCategory(body),
          spotType: extractSpotType(body),
          bedrooms: bb?.bedrooms ?? 1,
          bathrooms: bb?.bathrooms ?? 1,
          rent: rent ?? 0,
          utilitiesIncluded: extractUtilities(body),
          negotiable: extractNegotiable(body),
          gender: extractGender(body),
          dietary: extractDietary(body),
          furnished: extractFurnished(body),
          floor: extractFloor(body),
          amenities: [],
        },
      });
    } else {
      const price = extractFirstPrice(body) ?? 0;
      listings.push({
        type: "item",
        title: makeItemTitle(body),
        description: body.slice(0, 2000),
        author: null,
        isClaimed: false,
        status: "active",
        originalPosterName: msg.sender,
        originalPosterPhone: phone,
        item: {
          category: extractItemCategory(body),
          price,
          condition: "good",
        },
      });
    }
  }

  return listings;
}

// ---------------------------------------------------------------------------
// Database insertion (idempotent)
// ---------------------------------------------------------------------------

async function seedListings(listings: ParsedListing[]): Promise<number> {
  await mongoose.connect(MONGODB_URI!);

  let inserted = 0;

  for (const listing of listings) {
    // Idempotency check: same title + originalPosterName
    const exists = await Listing.findOne({
      title: listing.title,
      originalPosterName: listing.originalPosterName,
    });
    if (exists) continue;

    await Listing.create(listing);
    inserted++;
  }

  await mongoose.disconnect();
  return inserted;
}

// ---------------------------------------------------------------------------
// Entry point
// ---------------------------------------------------------------------------

async function main() {
  const chatPath = path.resolve(process.cwd(), "_chat.txt");

  if (!fs.existsSync(chatPath)) {
    console.error(`ERROR: _chat.txt not found at ${chatPath}`);
    process.exit(1);
  }

  console.log("Parsing chat file…");
  const messages = parseChatFile(chatPath);
  console.log(`  Total messages parsed: ${messages.length}`);

  const listings = extractListings(messages);
  const housingListings = listings.filter((l) => l.type === "housing");
  const itemListings = listings.filter((l) => l.type === "item");

  console.log(
    `Found ${housingListings.length} housing listings, ${itemListings.length} item listings.`
  );

  console.log("Connecting to MongoDB and inserting…");
  const inserted = await seedListings(listings);

  console.log(
    `Found ${housingListings.length} housing listings, ${itemListings.length} item listings. Inserted ${inserted} into database.`
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
