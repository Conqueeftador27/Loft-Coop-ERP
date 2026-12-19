# LOFT COOP ERP

A comprehensive, clickable frontend demonstration of **LOFT COOP ERP** for **The Loft I.T. Solutions**.
It presents the full administration ERP plus a member self-service portal for a fictional Philippine
cooperative, **LOFT COMMUNITY MULTI-PURPOSE COOPERATIVE** (San Fernando City, La Union, with branches in
Bauang and Agoo).

> This is a **client presentation demo**. Every transaction, approval, receipt and report is simulated
> with local sample data. There is no production backend, database, payment gateway or authentication.

---

## 1. Tech stack

- **React 19** + **TypeScript**
- **Vite 8**
- **Tailwind CSS 4** (via `@tailwindcss/vite`)
- **React Router 7** for navigation
- **Recharts** for charts
- **Lucide** for icons

---

## 2. Getting started

Requirements: Node.js 20+ and npm.

```bash
# from the loft-coop-erp directory
npm install
npm run dev
```

Open the URL Vite prints (normally `http://localhost:5173`).

### Production build

```bash
npm run build      # type-checks with tsc then builds with Vite
npm run preview    # serves the production build
```

### Standalone single-file demo (no server)

```bash
npm run build:standalone
```

Writes **`standalone/index.html`** – one fully self-contained file (CSS and JavaScript inlined,
no external assets). Double-click it, copy it to a USB drive or send it to a client: it runs offline
from `file://` and automatically uses hash routing in that mode.

Other HTML entry points:

- `index.html` – the Vite development entry (used by `npm run dev`)
- `dist/index.html` – the normal production build output (serve with `npm run preview`)

### Route & render QA

```bash
npm run check:routes   # every sidebar item resolves to a screen, no duplicate paths
npm run check:render   # renders all 167 screens through Vite SSR and reports runtime errors
npm run check:filters  # verifies the report filter engine (factors, dimensions, balanced totals)
```

Expected: 163 sidebar items, 143 config-driven pages, 12/12 portal pages routed, no missing
screens, **167/167 screens rendered successfully**, and **19/19 filter checks passed**.

---

## 3. Demo guide (5-minute walkthrough)

1. **Executive Overview** (`/dashboard/executive`) – KPIs, membership/savings/loan/collection charts,
   recent transactions, pending approvals, meetings and low-stock alerts.
2. **Switch role** from the top-right role switcher (e.g. Cashier or Board Member) and watch the
   sidebar access, identity and dashboard priority widget change.
3. **Membership → Member Directory** – search, filter, sort, open a row's action menu and choose
   *Open member profile*. The profile has 8 tabs (personal, membership, shares, savings, loans,
   transactions, documents, beneficiaries).
4. **Loans → Loan Applications** – open a loan to see the approval stepper, credit evaluation,
   amortization schedule, payment history, documents and printable statement. Use *Approve Loan*.
5. **Loans → Approval Queue** – approve or reject workflow items; the queue updates live.
6. **Accounting → Trial Balance / Income Statement / Balance Sheet / Cash Flow** – formal report
   layouts with filters, CSV export and print preview.
7. **Consumer Store / POS → POS Terminal** – add products to the cart, select a member for the 5%
   member price, tender cash and complete a sale to see the receipt.
8. **Member Portal** (`/portal`) – the separate self-service experience: dashboard, savings, loans,
   amortization with simulated payment, loan application wizard, statements, announcements and
   service requests.
9. **System Administration → Roles & Permissions** – toggle the permission matrix (demo only).
10. **Register New Member** – 3-step application wizard.

---

## 4. What is included

- **163 navigable sidebar screens** plus member profile and loan detail pages (164+ distinct screens),
  across:
  Dashboards · Membership · Share Capital · Savings & Deposits · Loan Management · Collections ·
  Accounting & Finance · Procurement · Inventory & Warehouse · Consumer Store/POS · Human Resources ·
  Fixed Assets · Governance & Compliance · Member Portal · Reports & Analytics · System Administration.
- **Admin shell** with collapsible/expandable navy sidebar, breadcrumbs, global search (Ctrl+K),
  notification panel, profile menu, demo-role switcher and DEMO MODE indicators.
- **Member portal shell** with its own banking-style navigation.
- **Reusable interaction engine** – every table supports search, filters, sorting, pagination,
  add/edit forms, record detail drawers, delete confirmation and CSV export.
- **Live report filters** – the period and branch selectors on every report screen update the demo
  document, its KPIs, charts, tables, print preview and CSV export in real time (rows with a real
  branch/date dimension are filtered; other figures use a clearly labeled demo allocation).
  Dashboard trend charts also respond to the selected period, and the filter state is kept in the URL.
- **Approval workflows** – approval queue, loan approval dialog, status steppers.
- **Documents** – printable trial balance, income statement, balance sheet, cash flow, loan
  portfolio report, statements, payslip, minutes and more, each with print preview.
- **Charts** on dashboards and module overviews (Recharts).
- **Presentation tools** – an in-app presentation guide (9-step walkthrough) in the top bar and a
  Demo Configuration control center (`System Administration → Demo Configuration`) to switch roles,
  review the seeded dataset, set the default branch and reset the demo.
- **Role-aware navigation** for 9 demo profiles (Super Administrator, General Manager,
  Accounting Officer, Loan Officer, Cashier, Membership Officer, Inventory Officer, Board Member,
  Cooperative Member).

---

## 5. Project structure

```
src/
  App.tsx                  Router: shell, config pages, custom experiences, portal
  nav.tsx                  Sidebar navigation tree + role access
  index.css                Design tokens and Tailwind layer
  components/
    AppShell.tsx           Admin shell (sidebar, topbar, search, notifications, role switcher)
    PortalShell.tsx        Member portal shell
    ModulePage.tsx         Config-driven page renderer (KPIs, charts, tables, reports, modals)
    DataTable.tsx          Search/filter/sort/paginate + add/edit/view/delete + CSV
    Charts.tsx             Recharts wrappers
    ui.tsx                 Buttons, badges, modal, drawer, tabs, dropdown, toast, KPI cards
  data/demo.ts             Central fictional dataset (shared by all modules)
  lib/format.ts            ₱ formatting, dates, status tones, CSV download
  lib/role.tsx             Demo role context
  pages/
    Dashboards.tsx         Five custom dashboards
    MemberProfile.tsx      Banking-style member profile (8 tabs)
    LoanDetail.tsx         Loan detail + approval queue
    PosTerminal.tsx        Interactive POS terminal
    RolesPermissions.tsx   Permission matrix
    portal/                Member portal screens
    *.tsx                  Module page configs (membership, loans, accounting, …)
scripts/check-routes.mjs   Route coverage QA
```

---

## 6. Demo data & limitations

- All names, members, balances, suppliers, products and transactions are **fictional sample data**
  defined in `src/data/demo.ts`.
- Financial statements are **demo documents** – not audited statements, official BIR documents or
  valid receipts.
- Actions such as approving a loan, posting a payment, sending a request or saving a record only
  change the local browser session and show a confirmation. Nothing is sent anywhere.
- No login is required. The role switcher is the presentation control for access-based views.
- Screens are responsive (desktop, tablet, mobile drawer navigation), but the ERP is designed for
  desktop presentation first.

---

## 7. Credits

**LOFT COOP ERP** – demo frontend build.
Product of **The Loft I.T. Solutions** · San Fernando City, La Union, Philippines.
