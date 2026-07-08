# System Prompt: Real Estate Plot Management System
## Stack: PHP · MySQL · React.js

---

## PROJECT OVERVIEW

You are building a **Real Estate Plot Management System** — a full-stack web application used by real estate companies (developers) who purchase large land parcels, divide them into numbered plots, sell plots to customers, manage installment payments, and generate official documents such as Temporary Files, Builder Files, and payment receipts/slips.

The system must be built with:
- **Backend:** PHP (read this for backend code structure "C:\xampp\htdocs\Industrial_Rubber_shop_app\Backend2")
- **Database:** MySQL
- **Frontend:** React.js (with React Router for SPA navigation)
- **Authentication:** Session-based or JWT token auth
- **File/Document Generation:** PDF slip and file generation (use libraries like DOMPDF for PHP or jsPDF for React)

---

## SYSTEM MODULES & MENU STRUCTURE

### 1. Authentication Module
- **Register** — Company admin creates the first account (super admin)
- **Login** — Email + password login with session/JWT
- **Dashboard** — After login, redirect to the main dashboard
- **Logout**

### 2. Company Settings Module
Menu: **Settings → Company Profile**

The logged-in admin can fill in and update company information. This data is stored in a `company_settings` table and is used as the header/letterhead on all generated documents (slips, files, certificates).

Fields:
- Company Logo (image upload)
- Company Name
- Company Registration Number
- NTN (National Tax Number)
- STRN (Sales Tax Registration Number)
- Office Address
- City, Province, Country
- Phone Number(s)
- Email Address
- Website (optional)
- Tagline / Slogan (optional)

All slips, Temporary Files, and Builder Files must display this company information at the top as a branded letterhead.

---

### 3. User Management Module
Menu: **Settings → Users**

- Create system users (staff who use the software)
- Roles: `super_admin`, `admin`, `manager`, `accountant`, `data_entry`
- Assign permissions per role (view, create, edit, delete)
- Each user has: name, email, password, role, status (active/inactive)

---

### 4. Project Management Module
Menu: **Projects → All Projects | Create Project**

A "Project" is a single land development scheme or housing society.

**Create Project form fields:**
- Project Name (e.g., "Green Valley Phase 1")
- Location / Address
- Total Land Area (in Kanal, Marla, Sq. Ft., or Acres)
- City
- Description / Notes
- Project Status: `Planning`, `Active`, `Completed`
- Start Date
- Project Map Image (upload a site map image — used as visual reference)

One project contains many **Blocks** and each block contains many **Plots**.

---

### 5. Block Management Module
Menu: **Projects → [Select Project] → Blocks**

- A project is divided into blocks (e.g., Block A, Block B, Block C)
- Each block has: Block Name/Letter, Description, Status

---

### 6. Plot Management Module
Menu: **Projects → [Select Project] → Plots**

Each plot belongs to a Block within a Project.

**Plot fields:**
- Plot Number (e.g., A-101, B-205)
- Block (linked)
- Plot Type: `Residential`, `Commercial`, `Semi-Commercial`, `Park`, `Mosque`, `Road`, `Reserved`
- Plot Size (in Marla, Kanal, Sq. Ft.)
- Plot Dimensions (e.g., 25x45 ft)
- Corner Plot: Yes/No
- Plot Status: `Available`, `Booked`, `Sold`, `On Hold`, `Reserved` (Parks/Mosques are auto-set to Reserved)
- Full Price (e.g., PKR 1,000,000)
- Notes

**Plot Map View:**
- Display a visual grid/map of all plots in a block, color-coded by type and status:
  - Green = Available
  - Red = Sold
  - Yellow = Booked
  - Blue = Park
  - Teal = Mosque
  - Grey = Road/Reserved

---

### 7. Customer Management Module
Menu: **Customers → All Customers | Add Customer**

**Customer fields:**
- Full Name
- Father's / Husband's Name
- CNIC Number (13-digit, formatted: XXXXX-XXXXXXX-X)
- Date of Birth
- Phone Number (primary + alternate)
- Email Address
- Permanent Address
- City
- Nominee Name
- Nominee CNIC
- Nominee Relation
- Customer Photo (upload)
- CNIC Front Image (upload)
- CNIC Back Image (upload)

---

### 8. Booking / Sale Module
Menu: **Sales → New Booking | All Bookings**

This is where a plot is sold to a customer.

**Booking/Sale form fields:**
- Select Project
- Select Block
- Select Plot (only Available plots shown)
- Select Customer (or create new inline)
- Sale Date
- Full Plot Price (auto-filled from plot, editable)
- Advance Payment Amount (e.g., PKR 100,000)
- Payment Mode for Advance: `Cash`, `Cheque`, `Bank Transfer`
- Cheque/Transfer Reference (if applicable)
- Remaining Amount (auto-calculated: Full Price − Advance)
- Installment Plan:
  - Duration: 1 year / 2 years / 3 years / 4 years / custom (in months)
  - Payment Frequency: `Monthly`
  - Number of Installments (auto-calculated based on months)
  - Monthly Installment Amount (auto-calculated: Remaining ÷ Number of Installments)
- Sale Agent / Staff Name
- Remarks / Notes

On saving, plot status is changed to `Booked`.

**After booking is saved**, two actions become available:
1. Generate **Temporary File** (can be done 1–2 months after booking)
2. Generate **Builder File** (after Temporary File is issued)

---

### 9. Temporary File Module
Menu: **Sales → [Select Booking] → Issue Temporary File**

- Available for bookings that are at least X days old (configurable)
- Generates a formal PDF document containing:
  - Company letterhead (logo, name, registration, NTN)
  - Document Title: "TEMPORARY ALLOTMENT LETTER"
  - File Number (auto-generated, e.g., TF-2024-0001)
  - Issue Date
  - Customer full details (name, father's name, CNIC, address)
  - Plot details (project, block, plot number, size, type)
  - Financial summary (full price, advance paid, remaining balance, installment plan)
  - Authorized signatory area (company seal + signature placeholder)
- File status: `Issued` / `Pending`

---

### 10. Builder File Module
Menu: **Sales → [Select Booking] → Issue Builder File**

- Only available after Temporary File has been issued
- Generates a formal PDF document containing:
  - Company letterhead
  - Document Title: "BUILDER ALLOTMENT FILE"
  - Builder File Number (auto-generated, e.g., BF-2024-0001)
  - Issue Date
  - All customer details
  - All plot details
  - Complete installment schedule table (installment #, due date, amount, status)
  - Authorized signatory area
- This file becomes the official ownership record
- Plot status changes to `Sold`

---

### 11. Installment / Payment Module
Menu: **Payments → Record Payment | Payment History**

**Record Payment form:**
- Select Customer (search by name or CNIC)
- Select Booking / Builder File
- Installment Number (auto-shows next due installment)
- Due Amount (auto-filled)
- Payment Date
- Amount Paid (can be partial or full)
- Payment Mode: `Cash`, `Cheque`, `Bank Transfer`, `Online`
- Reference Number (cheque no. / transaction ID)
- Late fee (if applicable)
- Received by (staff name)
- Remarks

**On saving:**
- Installment is marked as `Paid` (or `Partial`)
- A **Payment Receipt / Slip** PDF is auto-generated

**Payment Slip PDF must include:**
- Company letterhead (logo, name, NTN, address, phone)
- Document Title: "PAYMENT RECEIPT"
- Receipt Number (auto-incremented, e.g., REC-2024-00145)
- Date of Payment
- Customer Name, CNIC
- Plot Number, Block, Project
- Installment Number (e.g., "Installment 3 of 24")
- Amount Paid
- Payment Mode
- Running balance (Total Paid to date / Total Remaining)
- Authorized signature box
- Stamp / seal area

---

### 12. Reports Module
Menu: **Reports**

Sub-reports:
- **Plot Status Report** — All plots with current status, filter by project/block/type
- **Sales Report** — All bookings, date range filter, total revenue
- **Customer Ledger** — Per-customer full payment history, remaining balance
- **Installment Due Report** — List of upcoming/overdue installments
- **Revenue Summary** — Monthly/yearly collected vs remaining
- **Available Plots** — Quick list of unsold plots per project

All reports must be exportable to PDF and Excel/CSV.

---

## DATABASE SCHEMA (MySQL)

Design the following tables:

```sql
-- company_settings
id, logo, name, registration_number, ntn, strn, address, city, phone, email, website, tagline, created_at, updated_at

-- users
id, name, email, password, role ENUM('super_admin','admin','manager','accountant','data_entry'), status, created_at

-- projects
id, name, location, total_area, area_unit, city, description, status, start_date, map_image, created_at

-- blocks
id, project_id, name, description, status, created_at

-- plots
id, project_id, block_id, plot_number, plot_type ENUM('residential','commercial','semi_commercial','park','mosque','road','reserved'), size, size_unit, dimensions, corner_plot, status ENUM('available','booked','sold','on_hold','reserved'), full_price, notes, created_at

-- customers
id, full_name, father_husband_name, cnic, dob, phone_primary, phone_alternate, email, address, city, nominee_name, nominee_cnic, nominee_relation, photo, cnic_front, cnic_back, created_at

-- bookings
id, plot_id, customer_id, sale_date, full_price, advance_amount, advance_mode, advance_reference, remaining_amount, installment_months, total_installments, monthly_amount, sale_agent, remarks, status ENUM('active','completed','cancelled'), created_at

-- temporary_files
id, booking_id, file_number, issue_date, status ENUM('issued','pending'), pdf_path, created_at

-- builder_files
id, booking_id, temporary_file_id, file_number, issue_date, status ENUM('issued','pending'), pdf_path, created_at

-- installments
id, booking_id, installment_number, due_date, amount, status ENUM('pending','paid','partial','overdue'), created_at

-- payments
id, booking_id, installment_id, payment_date, amount_paid, payment_mode ENUM('cash','cheque','bank_transfer','online'), reference_number, late_fee, received_by, remarks, receipt_number, receipt_pdf_path, created_at
```

---

## REACT FRONTEND STRUCTURE

```
src/
├── components/
│   ├── Layout/
│   │   ├── Sidebar.jsx          ← Main navigation menu
│   │   ├── Header.jsx           ← Top bar with user info
│   │   └── Layout.jsx
│   ├── Common/
│   │   ├── DataTable.jsx
│   │   ├── Modal.jsx
│   │   ├── PDFViewer.jsx
│   │   └── StatusBadge.jsx
│   └── PlotMap/
│       └── PlotMapGrid.jsx      ← Color-coded plot grid
├── pages/
│   ├── Auth/
│   │   ├── Login.jsx
│   │   └── Register.jsx
│   ├── Dashboard/
│   │   └── Dashboard.jsx        ← KPI cards + quick stats
│   ├── Settings/
│   │   ├── CompanyProfile.jsx
│   │   └── UserManagement.jsx
│   ├── Projects/
│   │   ├── ProjectList.jsx
│   │   ├── ProjectCreate.jsx
│   │   ├── ProjectDetail.jsx
│   │   ├── BlockList.jsx
│   │   └── PlotList.jsx
│   ├── Customers/
│   │   ├── CustomerList.jsx
│   │   └── CustomerForm.jsx
│   ├── Sales/
│   │   ├── BookingList.jsx
│   │   ├── BookingForm.jsx
│   │   ├── BookingDetail.jsx
│   │   ├── TemporaryFile.jsx
│   │   └── BuilderFile.jsx
│   ├── Payments/
│   │   ├── PaymentForm.jsx
│   │   └── PaymentHistory.jsx
│   └── Reports/
│       └── Reports.jsx
├── services/
│   ├── api.js                   ← Axios instance with base URL + auth header
│   ├── auth.service.js
│   ├── project.service.js
│   ├── customer.service.js
│   ├── booking.service.js
│   └── payment.service.js
├── context/
│   └── AuthContext.jsx
└── App.jsx                      ← Routes with PrivateRoute guard
```

---

## SIDEBAR NAVIGATION MENU

```
Dashboard
────────────────
Projects
  ├── All Projects
  └── Create Project
────────────────
Customers
  ├── All Customers
  └── Add Customer
────────────────
Sales
  ├── All Bookings
  ├── New Booking
  ├── Temporary Files
  └── Builder Files
────────────────
Payments
  ├── Record Payment
  └── Payment History
────────────────
Reports
  ├── Plot Status
  ├── Sales Report
  ├── Customer Ledger
  ├── Installment Due
  └── Revenue Summary
────────────────
Settings
  ├── Company Profile
  └── Users
────────────────
Logout
```

---

## DASHBOARD KPIs

The dashboard must display the following summary cards:
- Total Projects
- Total Plots (breakdown: Available / Booked / Sold)
- Total Customers
- Revenue Collected (current month + total)
- Outstanding Balance (total remaining from all bookings)
- Overdue Installments (count + total amount)
- Recent Bookings (last 5 sales)
- Upcoming Installments (next 7 days)

---

## PDF DOCUMENT REQUIREMENTS

All generated PDFs (Temporary File, Builder File, Payment Slip) must:
1. Use the company logo and info from `company_settings` as the page header
2. Have a clean, professional layout with borders/tables
3. Include a unique auto-incremented document number
4. Be stored on the server and linked in the database
5. Be downloadable and printable from the frontend
6. Use DOMPDF (PHP) or Puppeteer for PDF generation

---

## API ENDPOINT STRUCTURE (Laravel/PHP REST API)

```
POST   /api/auth/login
POST   /api/auth/register
POST   /api/auth/logout

GET    /api/settings/company
POST   /api/settings/company

GET    /api/users
POST   /api/users
PUT    /api/users/{id}
DELETE /api/users/{id}

GET    /api/projects
POST   /api/projects
GET    /api/projects/{id}
PUT    /api/projects/{id}

GET    /api/projects/{id}/blocks
POST   /api/projects/{id}/blocks
GET    /api/blocks/{id}/plots
POST   /api/plots
PUT    /api/plots/{id}

GET    /api/customers
POST   /api/customers
GET    /api/customers/{id}
PUT    /api/customers/{id}

GET    /api/bookings
POST   /api/bookings
GET    /api/bookings/{id}
PUT    /api/bookings/{id}

POST   /api/bookings/{id}/temporary-file
GET    /api/bookings/{id}/temporary-file/download
POST   /api/bookings/{id}/builder-file
GET    /api/bookings/{id}/builder-file/download

GET    /api/bookings/{id}/installments
POST   /api/payments
GET    /api/payments/{id}/receipt/download

GET    /api/reports/plots
GET    /api/reports/sales
GET    /api/reports/ledger/{customer_id}
GET    /api/reports/installments-due
GET    /api/reports/revenue
```

---

## IMPLEMENTATION NOTES

1. **Security:** All API routes except `/auth/login` must require authentication. Use Laravel Sanctum or custom JWT middleware.
2. **Validation:** All form inputs must be validated server-side (PHP) and client-side (React).
3. **CNIC Format:** Enforce Pakistani CNIC format (XXXXX-XXXXXXX-X) with a mask input.
4. **Currency:** All monetary values stored in PKR (Pakistani Rupees) as integers (paisas or full rupees with 2 decimal precision).
5. **Installment Auto-generation:** When a booking is saved, automatically generate all installment rows in the `installments` table with calculated due dates.
6. **Receipt Numbering:** Receipt numbers must be sequential and never repeat (use a receipts_counter table or auto-increment with prefix).
7. **File Numbers:** TF-YYYY-XXXX and BF-YYYY-XXXX format.
8. **Role Permissions:** Data entry staff can create/view; managers can edit; admins can delete; super_admin has full access.
9. **Responsive UI:** React frontend must work on tablet and desktop screens (field agents use tablets).
10. **Print Mode:** Payment slips and files must have a print-friendly CSS mode.
