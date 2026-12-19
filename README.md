# ShopLedger

ShopLedger is a Node.js and Express point-of-sale application for product sales, stock tracking, Khata customer credit, GST invoices and reporting.

## Getting started

Install a recent Node.js release, then run the following commands from the project directory.

```sh
npm install
npm start
```

Open http://localhost:3000. Set the `PORT` environment variable to use a different port.

The included `data/db.json` starts empty. Populate it with your own sample products and customers before using the POS. Keep real customer records out of source control.

## Project layout

| Path | Purpose |
| --- | --- |
| `server.js` | Express application and invoice page |
| `config.js` | Shop details, GST slabs, coupons and inventory defaults |
| `routes/` | Product, order, customer and report endpoints |
| `lib/` | Pricing, tax, stock, ledger, invoice and storage logic |
| `public/` | Browser interface |
| `data/db.json` | Local JSON records |
| `docs/architecture.svg` | Architecture diagram |
| `test/` | In-memory regression tests |

## Tests

Run the Node.js test runner.

```sh
node --test
```

The tests use in-memory records. The package's `npm test` script is currently a placeholder.

## Storage

The application reads and writes `data/db.json` synchronously. Back up the file before changing live records. The repository contains an empty database template.
