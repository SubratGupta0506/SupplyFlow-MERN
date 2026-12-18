# SupplyFlow-MERN (SupplyFlow ERP)

A full-stack MERN (MongoDB, Express.js, React, Node.js) ERP application for managing the industrial sales workflow from customer enquiry through quotation, sales order, inventory reservation, and dispatch.

## 🔐 Application Security & VAPT Assessment

In addition to the ERP functionality, the SupplyFlow ERP backend has undergone a dedicated Application Security & VAPT assessment, following the lifecycle:

```text
Assessment → Findings → Remediation → Retesting
```

### Assessment Scope

- Authentication and JWT validation
- Role-Based Access Control (RBAC)
- API authorization testing
- Input validation
- Business-logic/state-transition testing
- API response data exposure
- CORS configuration
- HTTP security headers
- Dependency vulnerability assessment
- Build and runtime verification
- Remediation and retesting

### Findings Summary

| Finding | Severity | Status |
|---|---|---|
| API Over-Fetching / Excessive Data Exposure | Medium | ✅ Remediated |
| Missing HTTP Security Headers | Medium | ✅ Remediated |
| Vulnerable Transitive Development Dependencies | High | ⚠️ Assessed & Mitigated |

### Security Remediation

**F-01 — API Over-Fetching / Excessive Data Exposure (Medium) — Fixed and retested**
This was not an authorization bypass: `SALES_USER` is intentionally permitted to view sales-order information. The issue was that the API returned more fields than necessary. Broad Prisma relation loading was replaced with explicit Prisma `select` projections. The response size dropped from 9,282 bytes to 7,173 bytes (approximately 22.5% reduction), and the required business data remained available after remediation.

**F-02 — Missing HTTP Security Headers (Medium) — Fixed and retested**
Helmet was integrated using `app.use(helmet())`. After remediation, the following headers were observed: `Content-Security-Policy`, `Cross-Origin-Opener-Policy`, `Cross-Origin-Resource-Policy`, `Referrer-Policy`, `Strict-Transport-Security`, `X-Content-Type-Options`, `X-Frame-Options`, `X-DNS-Prefetch-Control`, `X-Download-Options`, `X-Permitted-Cross-Domain-Policies`, and `X-XSS-Protection`. The `X-Powered-By: Express` header was removed. Note that HSTS is relevant when HTTPS is correctly configured in production; it does not make the local HTTP environment secure.

**F-03 — Vulnerable Transitive Development Dependencies (High) — Assessed and mitigated**
The initial `npm audit` reported 7 high-severity vulnerabilities. A compatible Prisma patch update (6.19.0 → 6.19.3) reduced the reported count from 7 to 6. Dependency analysis traced the remaining issues to:

- `braces` via the development dependency chain `ts-node-dev -> chokidar@3.6.0 -> braces@3.0.3`
- `deepmerge-ts` via the Prisma CLI/config dependency chain

`npm audit fix --force` was intentionally not used, because the available forced remediation would introduce a breaking Prisma change. This finding is therefore classified as assessed and mitigated, not fully fixed, and requires continued dependency monitoring.

### Security Testing Results

| Test Case | Result |
|---|---|
| Request with missing JWT | `401 Unauthorized` |
| Request with invalid JWT | `401 Unauthorized` |
| Request with valid JWT | `200 OK` |
| `SALES_USER` attempting ADMIN-only inventory modification | `403 Forbidden` |
| `SALES_USER` attempting ADMIN-only Sales Order operation | `403 Forbidden` |
| Invalid/non-numeric Sales Order ID | `400 Bad Request` |
| Negative Sales Order ID | `400 Bad Request` |
| Invalid Sales Order state transition | `400 Bad Request` |
| CORS request with unauthorized `Origin` | Malicious origin not reflected |
| Security headers after Helmet remediation | Verified |
| `npm run build` | Succeeded |
| Backend health endpoint after remediation | Successful response |

### VAPT Report

The full assessment report is included in this repository:

📄 [SupplyFlow_Application_Security_VAPT_Report.pdf](./SupplyFlow_Application_Security_VAPT_Report.pdf)

> **Scope disclaimer:** The assessment was performed against the local application environment and should not be interpreted as a production security certification or a full infrastructure penetration test.

## Architecture

SupplyFlow-MERN uses a decoupled client-server architecture:

- **Frontend (`frontend/`)**: React + TypeScript + Vite single-page application using Axios (`VITE_API_BASE_URL`) for REST API communication and React Router for client-side navigation (with `vercel.json` SPA rewrites).
- **Backend (`backend/`)**: Node.js + Express.js + TypeScript REST API enforcing JWT authentication, role-based access control (`ADMIN` / `SALES_USER`), Zod request validation, and Mongoose ODM data access.
- **Database (`MongoDB`)**: Document database using 12 collections with ObjectId references, unique/compound indexes, and MongoDB ACID multi-document transactions (`session.withTransaction`) for order confirmation, cancellation, and dispatch.

> Note: Deploy the `backend/` service to **Render**, the `frontend/` application to **Vercel**, and connect the backend to **MongoDB Atlas** (see [Deployment](#deployment) below).


## Business Workflow

```text
Customer
   ↓
Enquiry
   ↓
Quotation
   ↓
Accepted Quotation
   ↓
Sales Order
   ↓
Admin Confirmation
   ↓
Inventory Reservation
   ↓
Dispatch
   ↓
Physical Stock Updated
```

## Features

### Authentication & Authorization
- JWT-based authentication
- Password hashing with bcrypt
- Role-based access control
- ADMIN and SALES_USER roles
- Protected backend APIs
- Backend-enforced authorization

### Customer Enquiries
- Create and view customer enquiries
- Customer information:
  - Company Name
  - Contact Person
  - Mobile
  - Email
  - City
- Required date and notes
- Multiple products and quantities per enquiry
- Enquiry status workflow:
  `NEW → QUOTED → WON / LOST`

### Quotations
- Create quotations from enquiries
- Multiple quotation line items
- Server-side price and total calculation
- Discount and GST calculation
- Valid-until date
- Quotation status workflow:
  `DRAFT → SENT → ACCEPTED / REJECTED`
- Accepted quotations can be converted into Sales Orders
- Rejected or draft quotations cannot be converted

### Sales Orders
- Convert accepted quotations into Sales Orders
- One quotation can generate at most one Sales Order
- Sales Order traceability to the originating quotation and enquiry
- Status workflow:
  `PENDING → CONFIRMED → DISPATCHED`
- Confirmed orders can be cancelled according to workflow rules

### Inventory
- Physical quantity tracking
- Reserved quantity tracking
- Available quantity calculated as:

```text
Available = Physical Quantity - Reserved Quantity
```

- Admin inventory updates
- Prevention of negative quantities
- Prevention of reserved quantity exceeding physical quantity
- Stock validation during order confirmation

### Reservation & Dispatch
- Inventory is reserved when an ADMIN confirms a Sales Order
- Physical stock remains unchanged during reservation
- Dispatch decreases physical stock
- Dispatch also decreases reserved stock
- Duplicate dispatch is prevented
- Dispatch is restricted to confirmed orders
- Transactional inventory updates protect stock consistency

## Roles & Permissions

| Operation | ADMIN | SALES_USER |
|---|---:|---:|
| Login | ✓ | ✓ |
| View enquiries | ✓ | ✓ |
| Create enquiries | ✓ | ✓ |
| View quotations | ✓ | ✓ |
| Create quotations | ✓ | ✓ |
| Update quotation status | ✓ | ✓ |
| Convert accepted quotation | ✓ | ✓ |
| View sales orders | ✓ | ✓ |
| View inventory | ✓ | ✓ |
| Confirm Sales Order | ✓ | — |
| Cancel confirmed Sales Order | ✓ | — |
| Update inventory | ✓ | — |
| Dispatch Sales Order | ✓ | — |

Authorization is enforced on the backend; frontend restrictions are not used as the security boundary.

## Tech Stack

### Frontend
- React
- TypeScript
- Vite
- Axios
- React Router

### Backend
- Node.js
- Express.js
- TypeScript
- JWT
- bcrypt
- Zod
- Helmet

### Database
- MongoDB
- Mongoose ODM

### Testing & API Documentation
- Jest
- Supertest
- Postman

## Project Structure

```text
SupplyFlow-MERN/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── app.ts
│   │   ├── seed.ts
│   │   └── server.ts
│   ├── tests/
│   ├── .env.example
│   ├── .gitignore
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── api/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   ├── App.tsx
│   │   ├── main.tsx
│   │   ├── styles.css
│   │   └── types.ts
│   ├── .env.example
│   ├── package.json
│   ├── vercel.json
│   └── vite.config.ts
│
├── docs/
│   ├── postman/
│   │   └── SupplyFlow_ERP_Postman_Collection.json
│   └── SupplyFlow_ERP_ER_Diagram.md
│
├── .gitignore
├── SupplyFlow_Application_Security_VAPT_Report.pdf
└── README.md
```

## Database Design

The application uses MongoDB with Mongoose ODM.

| Collection | Mongoose Model | Purpose & Key Constraints |
|---|---|---|
| `users` | `User` | Application users (`ADMIN`, `SALES_USER`); unique `email` |
| `customers` | `Customer` | Customer contact/company details; indexed `companyName` |
| `products` | `Product` | Product catalog & `basePrice`; unique `productCode`, indexed `category` |
| `inventory` | `Inventory` | `physicalQty` and `reservedQty`; unique `productId` |
| `enquiries` | `Enquiry` | Customer enquiries (`NEW`, `QUOTED`, `WON`, `LOST`); unique `enquiryNumber` |
| `enquiry_items` | `EnquiryItem` | Line items per enquiry; unique `{ enquiryId, productId }` |
| `quotations` | `Quotation` | Pricing, discount, GST & status (`DRAFT`, `SENT`, `ACCEPTED`, `REJECTED`); unique `quotationNumber`, unique `enquiryId` |
| `quotation_items` | `QuotationItem` | Line items per quotation; unique `{ quotationId, productId }` |
| `sales_orders` | `SalesOrder` | Sales orders (`PENDING`, `CONFIRMED`, `DISPATCHED`, `CANCELLED`); unique `orderNumber`, unique `quotationId` |
| `sales_order_items` | `SalesOrderItem` | Line items per sales order; unique `{ salesOrderId, productId }` |
| `dispatches` | `Dispatch` | Vehicle/driver dispatch records; unique `dispatchNumber`, unique `salesOrderId` |
| `dispatch_items` | `DispatchItem` | Line items per dispatch; unique `{ dispatchId, productId }` |

The database uses ObjectId references, unique indexes, compound indexes, and MongoDB ACID transactions to maintain workflow and inventory consistency.

> **Replica Set Requirement:** Multi-document MongoDB transactions (`session.withTransaction`) require MongoDB to run as a **replica set** (for example, MongoDB Atlas, which runs as a replica set by default, or a local single-node replica set initialized with `rs.initiate()`). Standalone `mongod` instances without a replica set do not support multi-document transactions.

See [docs/SupplyFlow_ERP_ER_Diagram.md](./docs/SupplyFlow_ERP_ER_Diagram.md) for the entity relationship diagram.

## API Endpoints

### Authentication

```http
POST /api/auth/login
```

### Enquiries

```http
POST /api/enquiries
GET  /api/enquiries
```

### Quotations

```http
POST  /api/quotations
GET   /api/quotations
PATCH /api/quotations/:id/status
POST  /api/quotations/:id/convert
```

### Sales Orders

```http
GET  /api/sales-orders
POST /api/sales-orders/:id/confirm
POST /api/sales-orders/:id/cancel
POST /api/sales-orders/:id/dispatch
```

### Inventory

```http
GET   /api/inventory
PATCH /api/inventory/:productId
```

All protected endpoints require a JWT Bearer token.

## Environment Variables

### Backend

Create:

```text
backend/.env
```

Example:

```env
MONGODB_URI="mongodb://localhost:27017/supplyflow_erp?replicaSet=rs0"
JWT_SECRET="your-secure-jwt-secret"
JWT_EXPIRES_IN="1d"
PORT=5000
FRONTEND_URL="http://localhost:5173"
```

Do not commit `.env` files.

### Frontend

Create:

```text
frontend/.env
```

Example:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Prerequisites

Install:

- Node.js
- npm
- MongoDB (configured as a replica set, or MongoDB Atlas)

Verify Node.js:

```cmd
node -v
npm -v
```

## Installation

Clone the repository and enter the project:

```cmd
git clone <repository-url>
cd SupplyFlow-MERN
```

### Backend Setup

```cmd
cd backend
npm install
```

Configure:

```text
backend/.env
```

Ensure MongoDB is running as a replica set (for local development with Docker):

```cmd
docker run -d --name supplyflow-mongo -p 27017:27017 mongo:7 --replSet rs0
docker exec supplyflow-mongo mongosh --eval "rs.initiate()"
```

Seed the database:

```cmd
npm run seed
```

Start the backend:

```cmd
npm run dev
```

Backend runs on:

```text
http://localhost:5000
```

### Frontend Setup

Open another terminal window:

```cmd
cd SupplyFlow-MERN\frontend
npm install
```

Configure:

```text
frontend/.env
```

Start the frontend:

```cmd
npm run dev
```

Open the Vite URL shown in the terminal.

## Database Commands

From `backend`:

Seed database:

```cmd
npm run seed
```

Build TypeScript:

```cmd
npm run build
```

## Test Credentials

> ⚠️ The following accounts are **seeded, local-development demonstration credentials only**. They are created by the database seed script for testing and demo purposes and **must not be used in production**. Replace them with secure, unique credentials in any real deployment.

Seeded accounts:

### ADMIN

```text
Email: admin@supplyflow.com
Password: Admin@123
Role: ADMIN
```

### SALES USER

```text
Email: sales@supplyflow.com
Password: Sales@123
Role: SALES_USER
```

## Testing

Backend automated tests:

```cmd
cd backend
npm test
```

The test suite covers:

- Authentication
- Role-based authorization
- Quotation total calculation
- Draft quotation conversion rejection
- Rejected quotation conversion rejection
- Duplicate Sales Order prevention
- Reservation beyond available inventory
- Unauthorized restricted operations
- Sales Order cancellation and reservation release

The API can also be tested using the Postman collection:

```text
docs/postman/SupplyFlow_ERP_Postman_Collection.json
```

Security-focused test results from the VAPT assessment are summarized in [Security Testing Results](#security-testing-results).

## Production Build Commands

### Backend

```cmd
cd backend
npm install
npm run build
npm start
```

(`npm run build` compiles TypeScript into `backend/dist/`, and `npm start` runs `node dist/server.js`.)

### Frontend

```cmd
cd frontend
npm install
npm run build
```

(`npm run build` type-checks via `tsc -b` and bundles static assets into `frontend/dist/`.)

## Deployment

### 1. MongoDB Atlas Setup (Required for Transactions)

1. Create a free or dedicated cluster on **MongoDB Atlas** (Atlas clusters automatically run as a replica set, satisfying MongoDB's multi-document ACID transaction requirement).
2. Create a database user with read/write permissions and allow network access (for Render, configure IP access list appropriately or use `0.0.0.0/0` if required by dynamic Render IPs).
3. Copy your SRV connection string and include the database name:
   ```text
   mongodb+srv://<username>:<password>@<cluster-url>/supplyflow_erp?retryWrites=true&w=majority
   ```
4. To seed initial users and products into the Atlas database **once** from your local machine (or a one-off Render Shell), set `MONGODB_URI` to your Atlas connection string and run:
   ```cmd
   cd backend
   npm run seed
   ```
   *(Or `node dist/seed.js` after `npm run build`.)*

### 2. Backend Deployment on Render

Create a new **Web Service** on Render connected to the `SupplyFlow-MERN` GitHub repository:

- **Root Directory**: `backend`
- **Environment**: `Node`
- **Build Command**: `npm install && npm run build`
- **Start Command**: `npm start`
- **Health Check Path**: `/api/health`

Configure the following environment variables on Render:

| Variable | Value / Format |
|---|---|
| `MONGODB_URI` | `mongodb+srv://<username>:<password>@<cluster-url>/supplyflow_erp?retryWrites=true&w=majority` |
| `JWT_SECRET` | Strong random secret string |
| `JWT_EXPIRES_IN` | `1d` |
| `FRONTEND_URL` | Your Vercel frontend URL (e.g. `https://supplyflow-mern.vercel.app`) |
| `PORT` | *(Provided automatically by Render)* |

### 3. Frontend Deployment on Vercel

Create a new **Project** on Vercel connected to the `SupplyFlow-MERN` GitHub repository:

- **Root Directory**: `frontend`
- **Framework Preset**: `Vite`
- **Build Command**: `npm run build`
- **Output Directory**: `dist`

Configure the following environment variable on Vercel:

| Variable | Value / Format |
|---|---|
| `VITE_API_BASE_URL` | `https://<your-render-service>.onrender.com/api` |

> `frontend/vercel.json` is already included to rewrite client-side routes to `/index.html` for React Router.

## Build Verification

Backend TypeScript build:

```cmd
cd backend
npm run build
```

Frontend production build:

```cmd
cd frontend
npm run build
```

## Inventory Consistency

The backend validates inventory operations using database transactions and guarded updates.

During reservation:

```text
Reserved Quantity increases
Physical Quantity remains unchanged
Available Quantity decreases
```

During dispatch:

```text
Physical Quantity decreases
Reserved Quantity decreases
```

Inventory updates are validated to prevent:

- Negative physical quantity
- Negative reserved quantity
- Reserved quantity greater than physical quantity
- Reservation beyond available stock
- Dispatch beyond reserved stock

## Security

- Passwords are hashed using bcrypt.
- Authentication uses JWT; protected routes require valid Bearer tokens.
- Role-based access control (RBAC) is enforced by backend middleware.
- Request validation uses Zod.
- HTTP security headers are applied using Helmet.
- API responses use explicit field selections and schema projections to limit data exposure.
- Database operations use Mongoose and MongoDB ACID transactions where workflow consistency is required.
- Sensitive environment variables are stored outside source control.
- Dependency vulnerabilities are assessed with `npm audit` and require continued monitoring (see [Security Remediation](#security-remediation)).

For assessment methodology, findings, and retest evidence, see [Application Security & VAPT Assessment](#-application-security--vapt-assessment).

## API Documentation

Import the Postman collection into Postman:

```text
docs/postman/SupplyFlow_ERP_Postman_Collection.json
```

The collection contains requests for:

- Authentication
- Enquiries
- Quotations
- Sales Orders
- Inventory
- Reservation
- Dispatch
- RBAC/error scenarios

## ER Diagram

The database entity relationship diagram is available at:

```text
docs/SupplyFlow_ERP_ER_Diagram.md
```

It documents the entities, primary keys, foreign keys, unique constraints, and relationships used by SupplyFlow ERP.

## Demo Flow

The recommended demonstration sequence is:

```text
1. Login as SALES_USER
2. Create a Customer Enquiry
3. Add multiple products and quantities
4. Create a Quotation
5. Send and accept the Quotation
6. Convert the accepted Quotation to a Sales Order
7. Login as ADMIN
8. Confirm the Sales Order
9. Verify inventory reservation
10. Dispatch the Sales Order
11. Verify physical and reserved inventory changes
```

## Repository Documentation

```text
README.md
    ↓
Project setup, workflow, APIs and testing

SupplyFlow_Application_Security_VAPT_Report.pdf
    ↓
Application security assessment, findings, remediation and retesting

docs/SupplyFlow_ERP_ER_Diagram.md
    ↓
Database relationships and constraints

docs/postman/SupplyFlow_ERP_Postman_Collection.json
    ↓
API testing and documentation
```

## Project Status

SupplyFlow ERP implements the core industrial sales workflow with:

- React frontend
- Express/Node.js backend
- MongoDB database
- Mongoose ODM
- JWT authentication
- Backend RBAC
- Transactional inventory reservation
- Sales order cancellation
- Dispatch processing
- Automated API/workflow tests
- Postman API collection
- ER diagram documentation
- Application Security & VAPT assessment with remediation and retesting
