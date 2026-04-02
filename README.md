# Flash Loyalty

A Progressive Web App (PWA) for managing customer loyalty points. Businesses award points to customers via QR code scanning; customers view their balances, track history, and redeem rewards.

## Features

- **QR Code Scanning** — Admins scan a customer's QR code to award points instantly
- **Points & Rewards** — Configurable points-per-peso rate with min/max redemption controls
- **Customer Dashboard** — Customers view their point balance, transaction history, and redeem rewards
- **Admin Panel** — Customer list, transaction management, reports, and app settings
- **Role-Based Access** — Separate flows for customers and admin users
- **PWA Support** — Installable on mobile with offline-capable service worker

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Auth**: Supabase Auth (SSR cookie-based)
- **Database**: PostgreSQL via Supabase + Prisma ORM
- **Styling**: Tailwind CSS
- **Validation**: Zod

## Getting Started

### Prerequisites

- Node.js 18+
- A Supabase project with a PostgreSQL database

### Environment Variables

Create a `.env.local` file at the project root:

```env
DATABASE_URL=               # Pooled PostgreSQL connection
DIRECT_URL=                 # Direct PostgreSQL connection (migrations only)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
NEXT_PUBLIC_APP_NAME=Flash Loyalty
```

### Setup

```bash
npm install

# Run database migrations
npm run db:migrate

# Seed default settings (pointsPerPeso, minRedemption, etc.)
npm run db:seed

# Start the dev server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available Scripts

| Command | Description |
|---|---|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run lint` | Run ESLint |
| `npm run db:migrate` | Run Prisma migrations |
| `npm run db:generate` | Regenerate Prisma client after schema changes |
| `npm run db:seed` | Seed default app settings |
| `npm run db:studio` | Open Prisma Studio |

## Project Structure

```
src/
├── app/
│   ├── (auth)/         # Login & registration
│   ├── (customer)/     # Customer dashboard, QR code, history, redeem
│   ├── (admin)/        # Scanner, customer list, reports, settings
│   └── api/            # REST API routes
├── lib/
│   ├── supabase/       # Supabase client (browser + server)
│   ├── prisma.ts       # Prisma client singleton
│   ├── points.ts       # Points calculation & QR generation
│   └── validations.ts  # Zod schemas
├── hooks/
│   └── useSettings.ts  # Fetches and caches app settings
└── proxy.ts            # Auth middleware & role-based redirects
```

## Data Models

- **User** — Synced with Supabase Auth; holds `qrToken`, `pointBalance`, and `role`
- **Transaction** — Records point changes (`AWARD | REDEEM | ADJUSTMENT`)
- **Setting** — Key-value config: `pointsPerPeso`, `minRedemption`, `maxAwardPerScan`, `businessName`

## API Routes

| Route | Method | Purpose |
|---|---|---|
| `/api/customers` | POST | Register new customer |
| `/api/customers/me` | GET | Authenticated user profile |
| `/api/customers/me/qr` | GET | Customer QR token |
| `/api/customers/[id]/transactions` | GET | Customer transaction history |
| `/api/transactions` | POST | Award points (admin) |
| `/api/transactions/redeem` | POST | Redeem points (customer) |
| `/api/settings` | GET/PUT | App configuration |
| `/api/reports` | GET | Analytics data |

## User Roles

- **Customer** — Registers, views their QR code for scanning, tracks points, redeems rewards
- **Admin** — Scans customer QR codes to award points, manages customers, views reports, configures settings

Admin users are identified by role in Supabase Auth user metadata and are automatically redirected to `/admin/dashboard` on login.
