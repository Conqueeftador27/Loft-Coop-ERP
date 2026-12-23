# LOFT COOP ERP Ecosystem

A complete interactive frontend demonstration of the **LOFT COOP** software ecosystem for
**The Loft I.T. Solutions**, built around a fictional Philippine cooperative:
**LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE** (San Fernando City, La Union; branches in Bauang and Agoo).

Three independent applications share one centralized demo data layer:

| Application | Route | Purpose |
|---|---|---|
| **LOFT COOP ERP** | `/` (or `/erp` to sign in) | Cooperative administration for executives and employees |
| **LOFT MEMBER PORTAL** | `/member-portal` | Member self-service banking portal |
| **LOFT CONSUMER STORE / POS** | `/consumer-store` | Retail store and point-of-sale platform |

> This is a **client presentation demo**. There is no production backend, real authentication,
> payment gateway or database. Every action is simulated with persistent sample data that is
> shared across the three applications in the browser (see *Shared data architecture*).

---

## 1. Tech stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS 4** (`@tailwindcss/vite`)
- **React Router 7**
- **Recharts** charts
- **Lucide** icons

---

## 2. Getting started

Requires Node.js 20+ and npm.

```powershell
npm install
npm run dev
```

Open **http://localhost:5173**.

If PowerShell blocks `npm`, use `npm.cmd run dev`.

### Build & deploy

```powershell
npm run build             # type-check + production build into dist/
npm run preview           # serve the production build
npm run build:standalone  # one self-contained HTML file at standalone/index.html
```

The repository includes a GitHub Actions workflow (`.github/workflows/deploy.yml`) that builds and
deploys the ERP to GitHub Pages on every push to `main`. The two connected applications live under
the same deployment at `/member-portal` and `/consumer-store`.

**Isolated mobile demo:** `mobile-demo.html` is a second presentation build of the same UI running on
its own dataset (`loft-mobile-demo-v1`, hash routing) and starting on the Member Hub. Open
`/mobile-demo.html` while the dev server runs, or on the deployed site. It never reads or changes the
main ERP demo data, and the primary `index.html` entry is unchanged.

### QA commands

```powershell
npm run check:routes       # every sidebar item resolves to a screen; no duplicate paths
npm run check:render       # SSR-renders all 197 screens and reports runtime errors
npm run check:filters      # report filter engine (factors, dimensions, balanced totals)
npm run check:integration  # cross-application workflows and the accounting engine
npm run check:nav          # role-based navigation, multi-role union, permissions, preferences
```

Expected: **197/197 screens rendered**, **19/19 filter checks**, **121/121 integration checks**,
**25/25 navigation checks**.

---

## 3. Demo credentials

### LOFT COOP ERP (`/`, sign-in at `/erp`)
No real login. Use the top-right **role switcher** (or the `/erp` sign-in screen) to become one of
9 profiles – Super Administrator, General Manager, Accounting Officer, Loan Officer, Cashier,
Membership Officer, Inventory Officer, Board Member, Cooperative Member.
Demo PIN: `1234`.

### LOFT MEMBER PORTAL (`/member-portal`)
Member number + PIN `demo1234`:

| Member no. | Member | Demo situation |
|---|---|---|
| `10001` | Maria Elena B. Dela Cruz | Active member with savings and an existing loan |
| `10002` | Lourdes T. Bacani | Active member with share capital and savings |
| `10003` | Cristina M. Villanueva | Member with a pending loan application |

Each member only sees their own records. Sessions are independent per application.

### LOFT CONSUMER STORE / POS (`/consumer-store`)
Store PIN `1234`:

| Role | Demo user | Can access |
|---|---|---|
| Cashier | Marlon T. Cabrera | Dashboard, POS, Sales, Member purchases, Cash |
| Store Supervisor | Sheila M. Ramos | + Products, Inventory, Reports |
| Store Manager | Dennis M. Olario | + Store Administration |

Member-credit sales require supervisor authorization: demo PIN `2468`.

---

## 4. Suggested demo flow

1. **ERP** → Executive Overview: KPIs, charts, approvals and role-aware widgets.
2. **Switch role** (top-right) to Cashier or Board Member to show access changes.
3. **ERP** → System Administration → **Connected Applications**: app status, users, sync logs,
   member-portal activity, store activity, access management.
4. **App switcher** (grid icon, top bar) → **LOFT Member Portal** → sign in as `10001`.
5. Member Portal → **My Loans** → submit a loan application; see it in the applications list.
6. Member Portal → **My Payments** → post a loan payment from savings; balances update.
7. Back to **ERP → Connected Applications** to see the new sync events and loan record.
8. **App switcher** → **LOFT Consumer Store / POS** → sign in as Cashier → **POS**.
9. Add products (or scan `PRD-1001`), pick a member, pay cash, complete the sale → receipt;
   stock decreases. Try a member-credit sale and enter PIN `2468`.
10. **Cash Management** → close the shift → end-of-day report.
11. Return to the ERP → inventory and POS sales reflect the new records.
12. Member Portal → **Documents**, **Notifications**, **Help & Support**.

---

## 5. What is included

### A. LOFT COOP ERP (administration)
158 navigable sidebar screens, organized into five role-based sections:
My Workspace · Cooperative Operations · Finance · Administration · System.
Dashboards · Membership · Share Capital · Savings & Deposits · Loan Management · Collections ·
Accounting & Finance · Procurement · Inventory & Warehouse · Human Resources · Fixed Assets ·
Governance & Compliance · Reports & Analytics · System Administration · **Connected Applications**.

Member Portal and Consumer Store/POS were removed from the ERP primary navigation – they are
standalone products managed through **System Administration → Connected Applications**.
Legacy back-office POS routes (`/pos/*`) are preserved but unlisted.

#### Role-based navigation (ERP)
- **Five sections:** My Workspace, Cooperative Operations, Finance, Administration, System.
- **Role filtering:** each group and selected items declare allowed roles; the sidebar is built from
  the signed-in role, and multi-role unions are supported without duplicates.
- **My Workspace:** dashboard, tasks, pending approvals, notifications, favorites and recently visited
  pages – tasks are derived from real demo records (loan evaluations, membership applications,
  installment applications, member requests, low stock).
- **Personalization:** favorites (star in the top bar), recently visited pages and expanded groups are
  persisted per demo role.
- **Global search (Ctrl+K):** searches authorized screens, members, loans and POS receipts with
  keyboard navigation; unauthorized records never appear.
- **Collapsible groups and icon-only sidebar** with tooltips; the active group expands automatically.
- **Breadcrumbs** follow the sidebar hierarchy (section → group → page).

### B. LOFT MEMBER PORTAL (standalone)
Own branding, login and responsive member-first navigation:
My Dashboard · **Grocery Shop** · **My Orders** · **My Accounts** · **Digital Member Card** · My Membership ·
My Share Capital · My Savings & Deposits · My Loans · My Payments · Installment Shop · Notifications ·
Documents · Help & Support · Account Settings.

Includes loan applications, savings deposits, loan payments from savings, profile-update requests,
support tickets, statements and printable documents.

The **Installment Shop** lets members buy appliances, electronics, motorcycles, gadgets and furniture
on installment: browse the catalog, choose a term with a live amortization calculator, apply (subject
to credit limit), track the application, then manage the active contract with its schedule, payments
and printable statement.

The Member Portal is also an **installable PWA** (manifest, app icons, service worker, offline cache,
install button and offline indicator) – install it from the portal header on HTTPS or localhost.
A **LOFT Mobile Apps** preview in the application switcher shows the Member Portal and the Consumer
Store inside phone and tablet frames.

**Members-only grocery e-commerce (Member Hub):** a marketplace-style shopping experience for active
members – discovery home with promotional banners, flash deals with a countdown, category shortcuts,
best sellers, recommendations, new arrivals, bundles, frequently purchased and recently viewed
products; category browsing with subcategories; search with filters and six sort modes; product pages
with ratings, demo reviews, favorites, sharing, related items and frequently-bought-together;
a voucher center; a selectable cart with save-for-later and voucher application; and a guided
checkout with pickup or delivery, six simulated payment methods (including cooperative account credit
with approval/rejection simulation), order tabs and tracking. Pending and suspended members see clear
access restrictions instead. Orders are stored in the same demo dataset as the Consumer Store's
**Online Orders** workspace, where store staff accept, prepare, mark ready/dispatch and complete them –
the member's tracking updates instantly. **Local Merchant Marketplace:** alongside the cooperative's own grocery, members can shop products
posted by local merchants and suppliers. Six verified merchant storefronts with 18 listings, seller
grouping in the shared cart, and the same checkout, order tracking and Consumer Store Online Orders
workspace. The ERP manages merchants and listing approvals under **Procurement → Marketplace
Merchants**, and completing an order deducts the merchant listing's stock.

Product images are illustrated category artwork; real photos
dropped into `public/images/grocery/` are used automatically.

### C. LOFT CONSUMER STORE / POS (standalone)
Own branding, login and retail navigation:
Store Dashboard · Point of Sale · **Online Orders** · Product Catalog · Sales Management · Inventory ·
Member Purchases · Cash Management · Reports · Store Administration.

The POS supports product search/scanning, categories, cart quantities, member pricing, manual
discounts, VAT display, cash and authorized member-credit payments, change computation, checkout,
receipt generation and live stock deduction.

---

## 6. Shared data architecture

The three applications are separate experiences over **one shared dataset** – no duplicate member or
product catalogs. `src/store/demoStore.tsx` implements this as a reducer-backed demo service with
`localStorage` persistence:

- **ERP is authoritative** for member balances, loan approvals and accounting.
- **Member Portal** reads member data and submits loan applications, payments, deposits and requests.
- **Consumer Store** reads the shared product catalog and posts sales, stock movements and member credit.
- Every cross-application action writes a **synchronization log** (and member notifications where relevant).
- Independent sessions are kept per application (ERP role, member login, store role).
- **ERP → Membership → Member Transaction History** is a live screen fed by the shared ledger: it shows
  every Member Portal payment/deposit/application and every Consumer Store member purchase with the
  source application, reference, amount and member link. The member profile's Transaction History tab
  reads the same ledger.
- **ERP → Loans → Loan Applications** is live too: applications submitted from the Member Portal appear
  in the list with a **Source** column, and open in the same loan detail, amortization and approval views.
- **Share Capital, Savings & Deposits and Loan Payments** ERP screens also read the shared store, so
  Member Portal contributions, deposits and payments appear there with their source application and
  journal reference. The member profile tabs use the same live records.

### Central accounting engine
`src/store/demoStore.tsx` includes a double-entry accounting engine:
- Configurable chart-of-accounts mapping (`GL`) for cash, receivables, inventory, payables, share capital, revenue, COGS, payroll and depreciation.
- Every financial event (share contribution, savings deposit/withdrawal, loan disbursement, loan payment, POS sale/void, procurement receiving, payroll, depreciation) posts a **validated, balanced** journal entry.
- Entries are **idempotent by source reference** – retrying an event never duplicates accounting.
- Each entry links back to its source transaction, and is visible in **Accounting → General Journal & Ledger** (journal, general ledger and live trial balance tabs), **System Administration → Integration Monitor** and **Demo Environment**.
- The same engine powers **Installment Financing** (`Loan Management → Installment Financing`): applications are approved, units released (stock −1, receivable booked), and payments allocated to interest and principal – with every step journaled, auditable and idempotent.
- A centralized **audit trail** records user, timestamp, module, reference, previous value, new value and status.

### Demo control and monitoring
- **Demo Environment** (`/admin/demo`) is the reset control center shared by all three apps:
  - **Demo session manager** – active session ID, start/end session, session activity with tagged records.
  - **Scoped reset actions** – *Clear Demo Entries* (keeps sample data, accounts and settings), *Reset Demo Data* (full restore, requires typing `RESET`), and *Restore Default Dataset*, each with confirmation, progress and a result summary (date/time, performed by, records cleared, modules restored, status).
  - **Auto-cleanup** – enable/disable and choose 30 min / 1 h / 2 h / 4 h / end of day / manual. Inactivity is tracked across ERP, Member Portal and Store tabs via a shared heartbeat, with a 2-minute warning; only demonstration data is ever removed.
  - **Record tagging** – every action in the session is registered with `is_demo_data`, `demo_session_id`, `created_by`, `created_at`, `resettable` and `data_origin`, and journal/audit/sync entries carry the session ID.
  - Live views of demo activity, integration events, failed transactions and synchronization status.
- **Cross-Module Integration Monitor** (`/admin/integration-monitor`): connected modules, processed/successful/pending/failed events, last sync, module pipelines, inspectable event log with retry, audit trail and module map.

Logical data domains include `core_users`, `members`, `membership_records`, `share_capital`,
`savings_accounts`, `loan_accounts`, `loan_applications`, `payments`, `products`, `product_categories`,
`inventory`, `pos_transactions`, `pos_transaction_items`, `cash_drawers`, `cashier_shifts`, `receipts`,
`application_settings`, `audit_logs` and `synchronization_logs` – shown in the ERP Connected
Applications screen. In production this would be a real API/database; here it is a typed mock service.

Role-based access: ERP roles (9 profiles), Member Portal (`Member` – own records only), Consumer Store
(`Cashier`, `Store Supervisor`, `Store Manager`). Cashiers cannot reach ERP finance or cooperative-wide
member data.

---

## 7. Report filters

Report screens have **live Period and Branch filters** that update the document, KPIs, charts, tables,
print preview and CSV export. Rows with a real branch/date dimension are filtered; other figures use a
clearly labeled **demo allocation**. The filter state is kept in the URL, and dashboard trend charts
also respond to the selected period. Financial statements remain internally balanced.

---

## 8. Project structure

```
src/
  App.tsx                       Router for all three applications
  nav.tsx                       ERP sidebar tree + role access
  data/demo.ts                  Central fictional dataset
  store/demoStore.tsx           Shared reducer, seed data, persistence, selectors
  lib/format.ts                 ₱ formatting, dates, status tones, CSV
  lib/reportFilters.ts          Report filter engine
  lib/role.tsx                  ERP demo role context
  components/
    AppShell.tsx                ERP shell (sidebar, topbar, search, role switcher)
    AppSwitcher.tsx             ERP application switcher
    ModulePage.tsx              Config-driven ERP page renderer
    DataTable.tsx               Table engine (search/filter/sort/CRUD/CSV)
    Charts.tsx                  Recharts wrappers
    ui.tsx                      Buttons, badges, modal, drawer, tabs, toast, KPI cards
  apps/
    erp/ConnectedApplications.tsx
    erp/ErpLogin.tsx
    member/MemberApp.tsx        Member login, shell, dashboard, membership, shares, savings
    member/MemberPages.tsx      Member loans, payments, notifications, documents, support, settings
    store/StoreApp.tsx          Store login, shell, dashboard, catalog, sales, inventory, members, cash, reports, admin
    store/StorePos.tsx          POS terminal
    shared/LoginLayout.tsx      Shared branded login layout
  pages/                        ERP module screen configs + custom ERP experiences
scripts/
  check-routes.mjs  smoke.mjs  smoke-entry.tsx  filter-check.mjs  integration-check.mjs  make-standalone.mjs
```

---

## 9. Demo data & limitations

- All names, balances, sales, products and transactions are **fictional sample data**.
- Financial statements, receipts, statements and certificates are **demo documents** – not audited
  statements, official BIR documents or valid receipts.
- Domain actions (approve, post, void, pay, sync) update the local demo session and show confirmations.
  Nothing is sent to a server or to GitHub from the UI.
- Data persists in the browser via `localStorage`; use the Demo Configuration screen or clear storage
  to reset.

---

## 10. Credits

**LOFT COOP ERP Ecosystem** – frontend demonstration for **The Loft I.T. Solutions**,
San Fernando City, La Union, Philippines.
