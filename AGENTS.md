# ShopLedger

## Project overview

ShopLedger is a Node.js and Express point-of-sale application for products, inventory, Khata customer credit, GST invoices and reporting.

## Source layout

- `server.js` mounts API routers, serves `public/` and renders printable invoices.
- `config.js` contains shop details, GST slabs, coupons and inventory defaults.
- `routes/` contains the products, orders, customers and reports routers.
- `lib/` contains business logic and JSON storage.
- `public/` contains the browser interface and its JavaScript and CSS.
- `data/db.json` holds products, orders, customers, settlements and audit entries.
- `docs/architecture.svg` describes the application structure.

## Working on changes

- Follow the existing CommonJS and Express patterns.
- Trace changes through the route, relevant library functions and persisted records.
- Check both checkout pricing in `lib/pricing.js` and printable figures in `lib/invoice.js` when changing tax or discount behavior.
- Check `lib/inventory.js` and `lib/orders.js` together when changing stock or cancellation. New order lines use `id`, while the current release function looks for `productId`.
- Check `lib/ledger.js` and `routes/customers.js` together when changing settlements or Khata balances.
- Dates currently use local `DD/MM/YYYY` strings. Review sorting and filtering in `lib/orders.js` and normalization in `lib/dates.js` when changing dates.
- Preserve existing business data. `lib/store.js` reads and writes the entire JSON file synchronously.

## Commands and verification

- `npm start` runs `node server.js` on port 3000 by default.
- The current `npm test` script is a placeholder that exits with failure. No automated test suite is present in the source tree.
- Follow the user's execution and file-editing constraints. Report which checks were actually performed.
