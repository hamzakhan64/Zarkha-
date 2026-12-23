# Zarkha

Zarkha is an online storefront for curated shawls, suede loafers, and leather shoes. It includes product browsing, product details, a shopping bag, wishlist and search experiences, order placement and tracking, plus an admin area for managing the catalog and orders.

## Features

- Product catalog with categories, variants, pricing, stock, and featured items
- Product detail pages with color and size options
- Search, quick view, shopping bag, and wishlist interfaces
- Checkout with cash-on-delivery orders
- Order tracking by order details
- Admin login and dashboard for products, inventory, and order statuses
- PostgreSQL database access through Neon and Drizzle ORM

## Tech stack

- Next.js 16 (App Router) and React 19
- TypeScript
- Tailwind CSS 4
- Neon serverless PostgreSQL
- Drizzle ORM and Drizzle Kit
- Zustand for client-side shop state

## Requirements

- Node.js compatible with the installed Next.js version
- npm
- A PostgreSQL database (Neon is configured by default)

## Getting started

1. Clone the repository and enter the project directory:

   ```bash
   git clone https://github.com/hamzakhan64/Zarkha-.git
   cd Zarkha-
   ```

2. Install dependencies:

   ```bash
   npm install
   ```

3. Create a local environment file from the example:

   ```bash
   cp .env.example .env.local
   ```

   On Windows PowerShell, use `Copy-Item .env.example .env.local` instead.

4. Set the environment values in `.env.local`:

   ```dotenv
   DATABASE_URL="postgresql://USER:PASSWORD@YOUR_NEON_HOST/neondb?sslmode=require"
   ADMIN_PIN="choose-a-private-admin-pin"
   ADMIN_COOKIE_SECRET="replace-with-a-long-random-secret"
   ```

   Keep `.env.local` private; do not commit real credentials. Use a strong, unique cookie secret in every deployed environment.

5. Create/update the database schema and seed the catalog:

   ```bash
   npm run db:push
   npm run db:seed
   ```

6. Start the development server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Available scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start the local Next.js development server |
| `npm run build` | Create an optimized production build |
| `npm run start` | Serve the production build (run `npm run build` first) |
| `npm run lint` | Run ESLint |
| `npm run db:push` | Push the Drizzle schema to the configured database |
| `npm run db:seed` | Insert/update the catalog seed products and variants |
| `npm run extract:assets` | Run the repository's asset extraction script |

## Main routes

| Route | Purpose |
| --- | --- |
| `/` | Storefront and product catalog |
| `/products/[slug]` | Product details |
| `/track-order` | Track an order |
| `/admin/login` | Admin sign-in |
| `/admin` | Admin dashboard |
| `/api/products` | Product API endpoint |

## Database

The Drizzle schema is in `src/db/schema.ts`, with the database connection in `src/db/index.ts`. The schema contains products, product variants, orders, and order items. Seed catalog data lives in `src/db/catalog-data.ts`.

`npm run db:push` changes the schema of the database selected by `DATABASE_URL`. Verify that this variable points to the intended development or production database before running it.

## Deployment notes

Deploy as a Node.js Next.js application. Configure `DATABASE_URL`, `ADMIN_PIN`, and `ADMIN_COOKIE_SECRET` as deployment environment variables, then build and start the app using the platform's Next.js integration or `npm run build` and `npm run start`. Make sure the deployed database has the current schema and catalog data.

## License

No license file is currently included. All rights are reserved unless a license is added to the repository.
