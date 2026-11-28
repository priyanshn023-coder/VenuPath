# VenuPath

Smart Indoor Navigation &amp; Discovery Platform

# DMart Navigator

A map-first supermarket navigation app built with React, TanStack Start/Router, TypeScript, Vite, Tailwind CSS, and Supabase. It includes a 60-product catalogue, 10 categories, a 12-aisle/48-shelf floor plan, indoor route suggestions, customer accounts, shopping lists, and role-gated admin screens.

The app uses an explicit offline preview when Supabase credentials are not configured. Preview data is not persisted as account data and map guidance is not live GPS tracking.

## Run locally

Requires Node.js 22+.

```sh
corepack pnpm install
corepack pnpm dev
```

```sh
corepack pnpm test
corepack pnpm lint
corepack pnpm build
```

The project uses React 19 and TanStack Start file-based routing. This architecture is retained.

## Supabase configuration

Set these values in the root `.env.local` file:

```dotenv
VITE_SUPABASE_URL=YOUR_SUPABASE_PROJECT_URL
VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_PUBLISHABLE_OR_ANON_KEY
```

Replace the placeholders with your project's URL and publishable/anon key, then restart Vite. `.env.local` is ignored by Git. Never put a Supabase service-role key in frontend code or this file.

Run [`supabase/schema.sql`](./supabase/schema.sql) in the Supabase SQL Editor to create the tables, relationships, indexes, auth provisioning trigger, RPCs, RLS policies, and initial catalogue/layout seed data. The script does not delete or overwrite existing rows. Review it and back up any existing project data before execution; it has not been applied automatically.

The schema seeds store `demo-store`, product IDs `p1`–`p60`, the existing 10 category IDs, and the current aisle/shelf geometry. New signups receive the `customer` role. To grant admin access, first create the account through signup, then use the Supabase SQL Editor as a trusted project administrator:

```sql
UPDATE public.user_roles
SET role = 'admin'
WHERE user_id = (
  SELECT id FROM auth.users WHERE email = 'admin@example.com'
);
```

The frontend cannot insert or update role rows; admin RPCs and RLS policies check the database role. Live Supabase operations require the schema script to be applied and the local environment values to be set.

The browser client is created lazily in `src/lib/supabase.ts`. Missing or placeholder credentials produce an explicit offline-preview status rather than silently pretending to connect.

## Embarko deployment

The app remains a TanStack Start server-rendered app. `vite.config.ts` pins Nitro to its `node-server` preset, and `npm start` (or `corepack pnpm start`) runs `scripts/start.mjs`, which requires `PORT` and binds Nitro to `0.0.0.0`.

In Embarko, use the Node app runtime with `npm run build` as the build command and `npm start` as the start command. Embarko supplies `PORT`. Do not upload `.env.local`, `node_modules`, or generated build output.

The Supabase URL and anon/publishable key are public browser configuration, not service-role secrets. Embarko omits `.env.local`, so set the deployment values in `src/lib/public-config.ts` before deploying. Local `.env.local` values override this file during development. Never place a service-role key in the public config or frontend.

## Pages

- `/`: map-first customer dashboard
- `/search`: product, brand, and category search
- `/product/$id`: product details and aisle/shelf location
- `/map`: interactive floor plan; `?product=p1` selects a product and `?all=true` selects shopping-list products
- `/shopping-list`: account-synced list for signed-in users; LocalStorage list for guests
- `/categories`, `/features`, `/about`, `/contact`: discovery and information
- `/login`, `/signup`, `/profile`: Supabase Auth and profile management
- `/admin`, `/admin/products`, `/admin/categories`: admin-role-gated management screens

## Organization

- `src/data`: preview catalogue, category seed data, map geometry, and route generation
- `src/services/supabase-data.ts`: Supabase catalogue, account, list, and admin operations
- `src/services/mock-data.ts`: reusable search and shopping-list operations
- `src/context/navigator-context.tsx`: authentication state, catalogue loading, guest-list merge, and persistence
- `src/components/navigator`: shared app shell, map, customer views, and admin views
- `src/routes`: TanStack file-based routes and metadata
- `src/lib/database.types.ts`: expected Supabase database and RPC TypeScript contract
- `src/test`: catalogue, location, route, list-merge, and Supabase client configuration tests

## Data and security notes

Product IDs, category IDs, store layout, and product locations remain stable so database-backed products can use the existing map and navigation logic. Product removal is a soft archive to preserve list/history references. Guest lists remain on the device and merge into the signed-in account list by product ID.

Admin route guards improve the UI experience but are not a security boundary. Database RLS and admin-only RPC checks must enforce authorization. Product images are representative; route distance and time are estimates from the floor-plan coordinates, not real-world GPS measurements.
