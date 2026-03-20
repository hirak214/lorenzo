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
  createdAt?: Date;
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
// Date range extraction for housing listings
// ---------------------------------------------------------------------------

const MONTH_MAP: Record<string, number> = {
  jan: 0, january: 0,
  feb: 1, february: 1,
  mar: 2, march: 2,
  apr: 3, april: 3,
  may: 4,
  jun: 5, june: 5,
  jul: 6, july: 6,
  aug: 7, august: 7,
  sep: 8, september: 8,
  oct: 9, october: 9,
  nov: 10, november: 10,
  dec: 11, december: 11,
};

const MONTH_NAMES = Object.keys(MONTH_MAP).join("|");

/**
 * Try to parse a month name into its 0-based index.
 */
function parseMonth(s: string): number | undefined {
  const m = MONTH_MAP[s.toLowerCase()];
  return m !== undefined ? m : undefined;
}

/**
 * Infer a full year for a month, relative to a reference date.
 * If the month is more than 3 months in the past relative to refDate,
 * assume next year.
 */
function inferYear(month: number, refDate: Date): number {
  const refYear = refDate.getFullYear();
  const refMonth = refDate.getMonth();
  // If the month is far in the past relative to the message date, assume next year
  if (month < refMonth - 3) return refYear + 1;
  return refYear;
}

/**
 * Extract start and end dates from text like:
 *   "Jan 2026 - Dec 2026", "January to December 2026"
 *   "Dec 11 - Jan 11", "Dec to July"
 *   "Jan 15 - May 30, 2026"
 *   "Available from January", "starting Dec 11"
 *   MM/DD - MM/DD patterns
 */
function extractDateRange(text: string, refDate: Date): { start?: Date; end?: Date } {
  const result: { start?: Date; end?: Date } = {};

  // Pattern 1: "MonthName DD? YYYY? (-|to|–|through) MonthName DD? YYYY?"
  const rangeRe = new RegExp(
    `(${MONTH_NAMES})\\s*(\\d{1,2})?[,\\s]*(\\d{4})?` +
    `\\s*(?:-|–|to|through|till|until)\\s*` +
    `(${MONTH_NAMES})\\s*(\\d{1,2})?[,\\s]*(\\d{4})?`,
    "i"
  );
  const rangeMatch = text.match(rangeRe);
  if (rangeMatch) {
    const [, startMonthStr, startDayStr, startYearStr, endMonthStr, endDayStr, endYearStr] = rangeMatch;
    const startMonth = parseMonth(startMonthStr)!;
    const endMonth = parseMonth(endMonthStr)!;
    const startDay = startDayStr ? parseInt(startDayStr) : 1;
    const endDay = endDayStr ? parseInt(endDayStr) : 1;
    const startYear = startYearStr ? parseInt(startYearStr) : inferYear(startMonth, refDate);
    const endYear = endYearStr ? parseInt(endYearStr) : (
      startYearStr ? parseInt(startYearStr) : inferYear(endMonth, refDate)
    );
    // If end is before start and years are the same, bump end year
    const s = new Date(startYear, startMonth, startDay);
    let e = new Date(endYear, endMonth, endDay);
    if (e < s) e = new Date(endYear + 1, endMonth, endDay);
    result.start = s;
    result.end = e;
    return result;
  }

  // Pattern 2: "MM/DD - MM/DD" or "MM/DD/YYYY - MM/DD/YYYY"
  const mmddRange = text.match(
    /(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?\s*(?:-|–|to|through)\s*(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/
  );
  if (mmddRange) {
    const [, sm, sd, sy, em, ed, ey] = mmddRange;
    const startMonth = parseInt(sm) - 1;
    const startDay = parseInt(sd);
    const endMonth = parseInt(em) - 1;
    const endDay = parseInt(ed);
    const startYear = sy ? (parseInt(sy) < 100 ? 2000 + parseInt(sy) : parseInt(sy)) : inferYear(startMonth, refDate);
    const endYear = ey ? (parseInt(ey) < 100 ? 2000 + parseInt(ey) : parseInt(ey)) : inferYear(endMonth, refDate);
    const s = new Date(startYear, startMonth, startDay);
    let e = new Date(endYear, endMonth, endDay);
    if (e < s) e = new Date(endYear + 1, endMonth, endDay);
    result.start = s;
    result.end = e;
    return result;
  }

  // Pattern 3: Single month with "from", "starting", "available", "move-in"
  const singleStart = text.match(
    new RegExp(`(?:from|starting|available|move[- ]?in)\\s+(${MONTH_NAMES})\\s*(\\d{1,2})?[,\\s]*(\\d{4})?`, "i")
  );
  if (singleStart) {
    const [, monthStr, dayStr, yearStr] = singleStart;
    const month = parseMonth(monthStr)!;
    const day = dayStr ? parseInt(dayStr) : 1;
    const year = yearStr ? parseInt(yearStr) : inferYear(month, refDate);
    result.start = new Date(year, month, day);
    return result;
  }

  return result;
}

function extractStartDate(text: string, refDate: Date): Date | undefined {
  return extractDateRange(text, refDate).start;
}

function extractEndDate(text: string, refDate: Date): Date | undefined {
  return extractDateRange(text, refDate).end;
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
        createdAt: msg.date,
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
          startDate: extractStartDate(body, msg.date) ?? msg.date,
          endDate: extractEndDate(body, msg.date),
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
        createdAt: msg.date,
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

    // Use the WhatsApp message date as createdAt instead of the insertion time
    const doc = new Listing(listing);
    if (listing.createdAt) {
      doc.set("createdAt", listing.createdAt);
    }
    await doc.save();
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
