# Lorenzo Marketplace

A peer-to-peer marketplace for USC students at The Lorenzo apartment complex — buy, sell, and find housing subleases without leaving the building.

![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat-square&logo=typescript)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-green?style=flat-square&logo=mongodb)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8?style=flat-square&logo=tailwindcss)

---

## Features

- **Housing listings** — sublease, lease transfer, and roommate search with filters for rent, gender preference, bed/bath count, and furnished status
- **Item marketplace** — sell or give away furniture, electronics, books, and more
- **Claim flow** — verified residents can claim auto-seeded listings scraped from the WhatsApp group chat
- **Image uploads** — powered by UploadThing for fast, reliable media hosting
- **Authentication** — NextAuth with Google and email/password providers
- **Saved listings** — bookmark housing and items for later
- **Profile management** — manage your listings and account details
- **WhatsApp chat seeder** — parse the Lorenzo WhatsApp group export and seed listings automatically

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Next.js 16 (App Router) |
| Language | TypeScript 5 |
| Database | MongoDB via Mongoose |
| Styling | Tailwind CSS 4 |
| Auth | NextAuth v4 |
| File uploads | UploadThing |
| Testing | Vitest + Testing Library |

---

## Getting Started

### Prerequisites

- Node.js 18+
- A MongoDB database (local or [MongoDB Atlas](https://www.mongodb.com/atlas))
- A Google OAuth app (for social login)
- An [UploadThing](https://uploadthing.com) account (for image uploads)

### 1. Clone the repository

```bash
git clone https://github.com/your-username/lorenzo.git
cd lorenzo
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Copy the example env file and fill in your values:

```bash
cp .env.example .env.local
```

Required variables:

```env
MONGODB_URI=mongodb+srv://<user>:<password>@cluster.mongodb.net/lorenzo
NEXTAUTH_SECRET=your-nextauth-secret
NEXTAUTH_URL=http://localhost:3000
GOOGLE_CLIENT_ID=your-google-client-id
GOOGLE_CLIENT_SECRET=your-google-client-secret
UPLOADTHING_SECRET=your-uploadthing-secret
UPLOADTHING_APP_ID=your-uploadthing-app-id
```

### 4. Start the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### 5. (Optional) Seed from WhatsApp chat

Export the Lorenzo WhatsApp group chat as `_chat.txt` in the project root, then run:

```bash
npm run seed
```

This parses the last two weeks of messages and creates housing and item listings automatically.

---

## Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start Next.js development server |
| `npm run build` | Build for production |
| `npm run start` | Start production server |
| `npm test` | Run unit tests with Vitest |
| `npm run lint` | Run ESLint |
| `npm run seed` | Seed listings from `_chat.txt` |

---

## Project Structure

```
src/
  app/          # Next.js App Router pages and API routes
  components/   # Reusable UI components
  lib/          # Database connection, models, utilities
  types/        # Shared TypeScript types
scripts/        # CLI utilities (seed script)
__tests__/      # Unit and integration tests
```

---

## Contributing

See [CONTRIBUTING.md](./CONTRIBUTING.md) for guidelines on how to contribute.

---

## License

This project is licensed under the [Apache License 2.0](./LICENSE).
