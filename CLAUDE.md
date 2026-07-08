# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

---

## Project Status

**In planning/specification phase.** Only `real_estate_system_prompt.md` exists. No code yet. The spec file is the source of truth for all requirements.

---

## Stack

- **Backend:** Core PHP 8.0+ (no framework) — mirror `C:\xampp\htdocs\Industrial_Rubber_shop_app\Backend2` structure
- **Database:** MySQL via PDO with prepared statements
- **Frontend:** React.js SPA with React Router
- **Auth:** JWT (`firebase/php-jwt`)
- **PDF generation:** DOMPDF (PHP-side)
- **Environment:** XAMPP on Windows, served at `http://localhost/RealEstate/`

---

## Architecture Reference

The Backend2 project at `C:\xampp\htdocs\Industrial_Rubber_shop_app\Backend2` is the proven pattern to follow.

**Backend structure to replicate:**
```
public/
  index.php          ← front controller: loads .env, PDO, CORS, exception handler, then requires routes
  .htaccess          ← rewrites all requests to index.php
src/
  config/
    database.php     ← returns PDO config array
    jwt.php          ← JWT secret + expiry from .env
  core/
    Router.php       ← matches HTTP method + path (regex), extracts params
  middleware/
    AuthMiddleware.php  ← verifies Bearer token, injects user into $request
  controllers/       ← one class per resource, receives PDO in constructor
  models/            ← data access, PDO prepared statements
  routes/
    api.php          ← instantiates controllers, registers all routes
  utils/
    Response.php     ← static helpers: success(), error(), notFound(), unauthorized()
    JwtHandler.php   ← encode/decode JWT
vendor/              ← composer deps
.env                 ← DB_HOST, DB_NAME, DB_USER, DB_PASS, JWT_SECRET, JWT_EXPIRE, APP_DEBUG
composer.json
```

**Frontend structure (React):**
```
src/
  components/Layout/   ← Sidebar, Header, Layout wrapper
  components/Common/   ← DataTable, Modal, PDFViewer, StatusBadge
  components/PlotMap/  ← PlotMapGrid (color-coded: green=available, red=sold, yellow=booked)
  pages/Auth/          ← Login, Register
  pages/Dashboard/     ← KPI cards
  pages/Settings/      ← CompanyProfile, UserManagement
  pages/Projects/      ← ProjectList, ProjectCreate, ProjectDetail, BlockList, PlotList
  pages/Customers/     ← CustomerList, CustomerForm
  pages/Sales/         ← BookingList, BookingForm, BookingDetail, TemporaryFile, BuilderFile
  pages/Payments/      ← PaymentForm, PaymentHistory
  pages/Reports/       ← Reports (all sub-reports)
  services/api.js      ← Axios instance with base URL + Authorization header
  context/AuthContext.jsx
  App.jsx              ← React Router with PrivateRoute guard
```

---

## Setup Commands

```bash
# Backend
cd c:\xampp\htdocs\RealEstate\backend
composer install
composer dump-autoload

# Database
mysql -u root < database.sql

# Frontend
cd c:\xampp\htdocs\RealEstate\frontend
npm install
npm run dev
```

No test framework or linter configured yet — add when implementing.

---

## Key Domain Rules

**Plot status flow:** `available` → `booked` (on booking save) → `sold` (on builder file issue). Parks/Mosques auto-set to `reserved`.

**Document numbering:** TF-YYYY-XXXX (temporary files), BF-YYYY-XXXX (builder files), REC-YYYY-XXXXX (payment receipts). Sequential, never reuse.

**Installment auto-generation:** When booking saved, generate all installment rows immediately with calculated due dates (advance date + N months each).

**Builder file prerequisite:** Temporary file must be `issued` before builder file can be created.

**Role hierarchy (ascending permissions):** `data_entry` → `accountant` → `manager` → `admin` → `super_admin`. Data entry = create/view only; manager = edit; admin = delete; super_admin = full.

**CNIC format:** Pakistani 13-digit, enforce mask XXXXX-XXXXXXX-X on input and store as formatted string.

**Currency:** PKR, store as decimal(15,2). All monetary display formatted with PKR prefix and thousands separators.

**PDF letterhead:** Every generated PDF (Temporary File, Builder File, Payment Receipt) uses `company_settings` row for logo + name + NTN + address header. Store generated PDF paths in db (`pdf_path` column).

---

## API Response Format

All endpoints return:
```json
{ "success": true|false, "message": "...", "data": {...}|[...] }
```

Use `Response.php` static helpers — never echo JSON directly from controllers.

---

## All API Routes

```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout

GET    /api/settings/company
POST   /api/settings/company

GET/POST        /api/users
PUT/DELETE      /api/users/{id}

GET/POST        /api/projects
GET/PUT         /api/projects/{id}
GET/POST        /api/projects/{id}/blocks
GET/POST        /api/blocks/{id}/plots
PUT             /api/plots/{id}

GET/POST        /api/customers
GET/PUT         /api/customers/{id}

GET/POST        /api/bookings
GET/PUT         /api/bookings/{id}

POST            /api/bookings/{id}/temporary-file
GET             /api/bookings/{id}/temporary-file/download
POST            /api/bookings/{id}/builder-file
GET             /api/bookings/{id}/builder-file/download

GET             /api/bookings/{id}/installments
POST            /api/payments
GET             /api/payments/{id}/receipt/download

GET             /api/reports/plots
GET             /api/reports/sales
GET             /api/reports/ledger/{customer_id}
GET             /api/reports/installments-due
GET             /api/reports/revenue
```

All routes except `/api/auth/login` and `/api/auth/register` require `Authorization: Bearer <token>` header.

---

## Database Tables

11 tables: `company_settings`, `users`, `projects`, `blocks`, `plots`, `customers`, `bookings`, `temporary_files`, `builder_files`, `installments`, `payments`.

Full schema in `real_estate_system_prompt.md` → "DATABASE SCHEMA" section.
