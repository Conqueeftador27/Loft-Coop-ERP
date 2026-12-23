# LOFT Member Ecosystem Demo

A standalone UI/UX presentation app for the member side of the LOFT COOP ecosystem.
It lives beside the main ERP and **imports its components read-only** – nothing in
`loft-coop-erp/src` is modified by this application.

## What it contains

One demo entry with three connected experiences, all on an isolated dataset:

1. **Member App & Portal** – `/member-portal/*`: dashboard, marketplace (coop grocery +
   local merchants), cart, checkout, vouchers, orders, accounts, member card, installments,
   payments, notifications, documents, support and settings.
2. **ERP Member Desk** – `/member-desk/*`: only member-connected ERP modules
   (member directory, membership applications, transactions, share capital, savings, loans,
   installment financing, connected applications).
3. **Consumer Store / POS** – `/consumer-store/*`: store dashboard, POS, online orders,
   products, sales, inventory, member purchases, cash management, reports and administration.

The main LOFT COOP ERP entry (`../index.html`) is untouched.

## Data

Frontend-only. All data is simulated in the shared demo store and persisted in the browser
under `loft-member-ecosystem-demo-v1`, separate from the main ERP dataset. There is no backend,
database, authentication server or payment integration.

## Run

Dependencies are reused from the parent project (nothing to install here):

```powershell
cd member-ecosystem-demo
..\node_modules\.bin\vite.cmd
```

Open the printed URL (usually http://localhost:5174).

## Build

```powershell
cd member-ecosystem-demo
..\node_modules\.bin\vite.cmd build
```

The static output goes to `member-ecosystem-demo/dist` and can be deployed under any
subpath (`base: './'`) or its own domain.

## Single-file build (double-clickable)

```powershell
cd member-ecosystem-demo
..\node_modules\.bin\vite.cmd build
node scripts\make-standalone.mjs
```

This writes `standalone/index.html` – one self-contained file with the CSS and JavaScript
inlined and no external references. Open it directly in a browser (hash routing means it
works from `file://`).

## Demo logins

- **Member Portal:** member `10001` (Maria Elena B. Dela Cruz), `10002`, `10003` – PIN `demo1234`
- **Consumer Store:** Cashier / Store Supervisor / Store Manager – PIN `1234`
- **ERP Member Desk:** uses the default Super Administrator demo role

All actions are simulations and clearly labeled DEMO.
