# DMart Navigator

A frontend-only supermarket navigation demo with 60 products, 10 categories, 12 aisles, and 48 shelves. No database, backend APIs, real authentication, or checkout is configured.

## Run locally

Requires a recent Node.js (22+) and npm, or Bun.

```sh
npm install
npm run dev
```

```sh
npm test
npm run build
```

The existing Lovable template uses React 19, TanStack Start file-based routing, TypeScript, Vite, and Tailwind CSS v4. This supported template is retained rather than replacing it with React Router DOM. Application behavior is frontend-only; the framework provides the development and page-serving shell.

## Pages

- `/`: usable customer dashboard
- `/welcome`: introduction
- `/search`: live product and brand search with category filters
- `/product/$id`: product details
- `/map`: interactive SVG store map; `?product=p1` selects one product and `?all=true` selects shopping-list products
- `/shopping-list`: device-local saved list, quantities, and collection progress
- `/categories`, `/features`, `/about`, `/contact`: discovery and information
- `/login`, `/signup`: clearly labeled frontend demo profiles; passwords are never stored or sent
- `/admin`, `/admin/products`, `/admin/categories`: session-only mock administration
- Unknown paths: 404 page

## Organization

- `src/data`: catalog, categories, shared aisle/shelf geometry, and walkway route generation
- `src/services/mock-data.ts`: pure search and shopping-list operations
- `src/context/navigator-context.tsx`: replaceable frontend state and device-local list persistence
- `src/components/navigator`: shared shell, cards, map, and focused page views
- `src/routes`: file-based pages and per-page social metadata
- `src/styles.css`: semantic theme tokens and responsive design
- `src/assets/*.asset.json`: original generated imagery hosted through Lovable Assets
- `src/test/navigator.test.ts`: catalog, search, location, walking-route, and quantity tests

## Demo behavior

Product and category management changes are intentionally session-only. Shopping lists and remembered demo profiles use LocalStorage. Deleting a product removes it from the list. Categories containing products must have those products reassigned before deletion.

Map routes follow shared walkways from the entrance to selected shelf coordinates; they are suggestions, not live tracking or optimized real-store routes. Product images are representative rather than exact brand packaging. Prices are indicative only. The fictional store is not an official DMart service.

Future data integration can replace the mock state and service operations while preserving product IDs, category IDs, aisle and shelf references. No backend dependencies or credentials have been added.
