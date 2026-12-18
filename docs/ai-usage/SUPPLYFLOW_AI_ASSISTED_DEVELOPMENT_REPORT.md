# SUPPLYFLOW_AI_ASSISTED_DEVELOPMENT_REPORT

**Project:** SupplyFlow-MERN (Industrial Sales & Inventory ERP)  
**Assessment Context:** Frigga Cloud Software Developer Intern Assignment — AI Tool Usage Evaluation Criterion (15%)  
**Primary AI Development Environment:** Antigravity  
**Repository Commits Inspected:** `5cb4c59` (2026-12-18 23:04:57 +0530), `dfacab1` (2026-12-18 23:39:37 +0530)  
**Live Deployment URLs (Developer-Provided):**
- Frontend: `https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app/login`
- Backend API: `https://supplyflow-mern-backend.onrender.com`

---

## Executive Summary

This report documents the genuine, human-supervised, AI-assisted software engineering workflow used to migrate, stabilize, test, and prepare **SupplyFlow** from a **PERN** (PostgreSQL, Express, React, Node.js + Prisma) architecture to a **MERN** (MongoDB, Express, React, Node.js + Mongoose) production-ready repository using **Antigravity**.

Every section distinguishes:
1. **Verified repository and session evidence** (git commits `5cb4c59` and `dfacab1`, source files, Antigravity conversation record `383172a4-55d6-4806-8a30-7a40bff8633e`, TypeScript builds, and Jest/Supertest runs).
2. **Reconstructed representative prompts** (explicitly labeled when summarized rather than quoted verbatim).
3. **External deployment/runtime actions requiring developer confirmation** (Render dashboard logs, Vercel environment setup, MongoDB Atlas setup, and live browser Network inspection).

No alternative AI tools (such as Code0), fabricated logs, synthetic screenshots, or unverified productivity percentages are claimed in this report.

---

## Chapter 1: Introduction

### 1.1 Project Overview
**SupplyFlow-MERN** is a full-stack industrial sales and inventory ERP system managing the end-to-end commercial workflow:

`Customer -> Enquiry -> Quotation -> Sales Order -> Admin Confirmation (Stock Reservation) -> Dispatch (Stock Deduction) / Cancellation (Stock Release)`

The backend (`backend/`) is built with Node.js, Express 5, TypeScript, Mongoose, JWT authentication, bcrypt password hashing, and Zod validation. The frontend (`frontend/`) is a React 19 + TypeScript + Vite single-page application communicating with the backend via Axios (`VITE_API_BASE_URL`).

### 1.2 Purpose of AI-Assisted Development
During a 72-hour assignment window, the primary engineering challenge was performing a **non-destructive database-layer migration** from PostgreSQL + Prisma to MongoDB + Mongoose while preserving:
- Existing REST API contracts and HTTP status codes
- JWT + bcrypt authentication and `ADMIN` / `SALES_USER` RBAC boundaries
- Server-side quotation pricing (discount + GST) and state-machine validations
- Atomic, concurrency-safe inventory reservation, release, and dispatch deduction
- Frontend UI, components, and workflows without redesign

### 1.3 Why AI Assistance Was Used
Antigravity was used as an engineering force multiplier for:
- Rapidly auditing all 12 Prisma models, controllers, validators, tests, and frontend TypeScript types before editing
- Mapping relational tables, unique constraints, and `Decimal` / `Int` IDs cleanly to MongoDB collections and ObjectIds
- Scaffolding repetitive Mongoose schemas and virtual populations consistently
- Executing iterative local build (`tsc`, `vite build`), seed, and integration-test verification against an ephemeral MongoDB replica set (`rs0`)
- Identifying deployment readiness gaps (CORS normalization, production `localhost` fallback removal, `.gitignore` cleanup, and documentation)

### 1.4 Developer's Responsibility for Final Implementation
AI assistance did not replace developer ownership. The developer remained solely responsible for:
- Defining strict constraints (database-only migration, minimal diff, no UI redesign, no hardcoded secrets)
- Reviewing architectural decisions (separate item collections vs embedded subdocuments, ObjectId string handling in the frontend, replica-set transactions)
- Provisioning cloud infrastructure (GitHub repository creation, MongoDB Atlas cluster, Render web service, Vercel project)
- Configuring production environment variables and verifying live deployed behavior in the browser, Network tab, and hosting logs

---

## Chapter 2: AI Development Environment

The project was developed and migrated inside **Antigravity**, an agentic IDE and terminal-integrated AI engineering environment. Unlike single-snippet autocomplete tools, Antigravity operated directly over the workspace (`c:\Users\hksub\Downloads\SupplyFlow-main`) with structured inspection, planning, editing, and verification loops.

### Core Antigravity Capabilities Used

1. **Repository Exploration:**
   Enumerated backend, frontend, `docs/`, and test directories (`Get-ChildItem`) and searched for cross-cutting references (`Select-String` for `prisma`, `postgres`, `localhost`, and `.env`).
2. **Context-Aware Code Analysis:**
   Read the entire Prisma schema (`253` lines), all 5 backend controllers, auth/role/validation middleware, Zod validators, `backend/tests/*.ts`, and frontend pages (`Enquiries.tsx`, `Inventory.tsx`, `Quotations.tsx`, `SalesOrders.tsx`, `types.ts`, `client.ts`) to detect subtle cross-layer dependencies (such as numeric ID assumptions in React state and `Number(...)` parsing).
3. **Task Planning:**
   Maintained ordered execution checklists (inspection -> model creation -> controller/validator migration -> frontend ID adaptation -> seed & Prisma removal -> build & smoke verification) before modifying files.
4. **Code Generation and Editing:**
   Created `backend/src/models/*.ts`, `backend/src/config/db.ts`, `backend/src/utils/transaction.ts`, and `backend/src/seed.ts`, and applied targeted edits across controllers, validators, frontend types/pages, `.gitignore`, `.env.example`, and `README.md`.
5. **Debugging Assistance:**
   Diagnosed transient Windows sandbox network limits during `npm install`, `execSync` event-loop blocking with `MongoMemoryReplSet`, and the `$setOnInsert` demo-user password hash update bug in `backend/src/seed.ts`.
6. **Testing Support:**
   Updated `backend/tests/api.test.ts` and `backend/tests/workflow.test.ts` for Mongoose + ObjectIds, added a dispatch inventory-deduction test, and ran both Jest (`13/13` tests) and a concurrent reservation smoke script (`Promise.all` returning `[200, 409]`).
7. **Documentation Generation:**
   Updated `README.md` with MERN architecture, MongoDB collection mappings, replica-set requirements, Render/Vercel/Atlas deployment steps, and authored this AI-usage report.
8. **Deployment Troubleshooting:**
   Hardened CORS origin handling in `backend/src/app.ts` and eliminated production `localhost:5000` bundle fallbacks in `frontend/src/api/client.ts` while documenting Render and Vercel configurations.

---

## Chapter 3: AI-Assisted Development Lifecycle

```mermaid
flowchart TD
    A["1. Inspect PERN Codebase<br/>(Prisma, Controllers, Frontend Types)"] --> B["2. Analyze Constraints & Risks<br/>(ObjectIds, Transactions, RBAC)"]
    B --> C["3. Plan MERN Architecture<br/>(12 Collections + Virtuals + rs0)"]
    C --> D["4. Implement Models & DB Utils<br/>(db.ts, transaction.ts, models/*.ts)"]
    D --> E["5. Migrate Backend & Frontend IDs<br/>(Controllers, Validators, React Types)"]
    E --> F["6. Fix Seeding & Test Suite<br/>(seed.ts, api.test.ts, workflow.test.ts)"]
    F --> G["7. Verify Builds & Smoke Checks<br/>(tsc, vite build, Jest 13/13, rs0)"]
    G --> H["8. Deployment Prep & Live Debugging<br/>(CORS, VITE_API_BASE_URL, Render/Vercel)"]
```

### Activity 1: Understanding the Existing PERN Application
- **Engineering Objective:** Map all database models, controllers, routes, auth logic, validators, tests, and frontend API consumers before changing any code.
- **Problem Encountered:** Frontend pages (`Enquiries.tsx`, `Inventory.tsx`, `Quotations.tsx`, `SalesOrders.tsx`) and backend tests (`workflow.test.ts`) assumed integer primary keys (`productId: 1`, `Number(e.target.value)`, `<= 0`).
- **Task Instruction (Verbatim Session Record):** *"First inspect the entire existing project, including: Prisma schema, Backend models, controllers, services and routes, Authentication and authorization, Frontend API calls and TypeScript types, Existing business workflows."*
- **AI Assistance Provided:** Systematic file discovery and full read-through of `schema.prisma`, `backend/src/`, `backend/tests/`, and `frontend/src/`.
- **Changes Made:** None (read-only discovery phase).
- **Developer Review & Verification:** Verified all 12 Prisma models and confirmed no hidden `services/` directory existed despite an outdated `README.md` tree entry.
- **Outcome:** Identified the cross-layer ID type mismatch and Prisma `Decimal` serialization format (`"37000"` vs `37000`) upfront.

### Activity 2: Analyzing Migration Requirements
- **Engineering Objective:** Define strict boundaries so only the persistence layer changed without breaking API contracts or UI behavior.
- **Problem Encountered:** Ensuring multi-document workflows (enquiry creation, quotation creation/status transition, sales order conversion, stock reservation, cancellation, dispatch) remained atomic after leaving PostgreSQL.
- **Task Instruction (Verbatim Session Record):** *"Ensure inventory operations are safe and consistent. Handle concurrent stock updates properly. Use MongoDB transactions where multiple documents must be updated atomically. Document the replica-set requirement."*
- **AI Assistance Provided:** Mapped Prisma `$transaction(..., Serializable)` and `$executeRaw` guarded SQL updates to Mongoose `ClientSession` transactions and atomic conditional `findOneAndUpdate` filters.
- **Changes Made:** Design specification established before coding.
- **Developer Review & Verification:** Confirmed alignment with `docs/SupplyFlow_ERP_ER_Diagram.md` and VAPT security projections (`select` limits).
- **Outcome:** Zero unplanned scope expansion or UI changes.

### Activity 3: Planning the MERN Architecture
- **Engineering Objective:** Choose between embedded item arrays and separate item collections in MongoDB.
- **Problem Encountered:** Prisma responses return scalar foreign keys (`productId`, `customerId`, `enquiryId`) **alongside** populated nested objects (`product`, `customer`, `enquiry`). Standard Mongoose `populate("productId")` overwrites the scalar ID field with the populated document, which would break frontend selectors and `order.items.map(item => ({ productId: item.productId }))`.
- **Task Instruction (Reconstructed Representative Prompt):** *"Design a Mongoose schema architecture that preserves Prisma's exact response shape—keeping scalar `productId`/`customerId` strings intact while populating nested `product`/`customer` objects—and enforces composite unique constraints."*
- **AI Assistance Provided:** Proposed 12 Mongoose models mirroring the 12 Prisma models, using **virtual populate fields** (`product`, `customer`, `enquiry`, `quotation`, `salesOrder`, `dispatch`, `items`) plus a shared `schemaOptions.ts` transform (`_id -> id`, `__v` removed, `virtuals: true`).
- **Changes Made:** Architecture locked in before model generation.
- **Developer Review & Verification:** Confirmed compound unique indexes (`{ enquiryId: 1, productId: 1 }`, etc.) and virtual populate behavior match existing frontend expectations.
- **Outcome:** Preserved API response structure across all endpoints.

### Activity 4: Converting Prisma Models to Mongoose Schemas
- **Engineering Objective:** Translate all 12 Prisma models, enums, unique constraints, indexes, and timestamps into TypeScript Mongoose schemas.
- **Problem Encountered:** `Dispatch` only had `createdAt` (no `updatedAt`) in Prisma, and numeric monetary fields had to remain standard numbers for JavaScript arithmetic while avoiding `Decimal128` JSON wrapper objects (`$numberDecimal`).
- **Task Instruction (Reconstructed Representative Prompt):** *"Generate Mongoose models in `backend/src/models/` matching `schema.prisma`, preserving enums, unique indexes, and virtual relations, with a shared `id` JSON transform."*
- **AI Assistance Provided:** Created `schemaOptions.ts`, 12 model files (`User.ts` through `DispatchItem.ts`), and barrel export `models/index.ts`.
- **Changes Made:** Created 14 files in `backend/src/models/`.
- **Developer Review & Verification:** Verified field names (`physicalQty`, `reservedQty`, `passwordHash`), collection names (`users`, `sales_orders`, etc.), and `timestamps` settings against `schema.prisma`.
- **Outcome:** Clean TypeScript compilation (`strict: true`) for all models.

### Activity 5: Implementing MongoDB Connection and Transaction Utilities
- **Engineering Objective:** Replace `backend/src/config/prisma.ts` with a fail-fast MongoDB connection manager and reusable ACID transaction wrapper.
- **Problem Encountered:** Mongoose `Model.create(doc, { session })` throws if not passed an array (`Model.create([doc], { session })`), and reads inside a transaction must attach `.session(session)`. Additionally, `server.ts` previously did not await DB connection before `app.listen()`.
- **Task Instruction (Reconstructed Representative Prompt):** *"Implement `connectDB`/`disconnectDB` in `backend/src/config/db.ts`, a `runInTransaction` helper using `session.withTransaction`, and update `server.ts` to connect before listening."*
- **AI Assistance Provided:** Authored `db.ts`, `utils/transaction.ts`, and updated `server.ts` to await `connectDB()` inside `startServer()`.
- **Changes Made:** Created `db.ts` and `transaction.ts`; updated `server.ts`; deleted `prisma.ts` and `backend/prisma/`.
- **Developer Review & Verification:** Verified `MONGODB_URI` presence check and startup error exit behavior (`process.exit(1)`).
- **Outcome:** Server refuses to accept traffic if MongoDB connection fails.

### Activity 6: Updating Backend APIs and Controllers
- **Engineering Objective:** Migrate all 5 controllers (`auth`, `enquiry`, `inventory`, `quotation`, `salesOrder`) and 5 Zod validators from Prisma queries and numeric IDs to Mongoose and `ObjectId` validation.
- **Problem Encountered:** Express 5 `@types/express@5.0.6` types `req.params.*` as `string | string[]`, and MongoDB duplicate/conflict errors use codes `11000` (duplicate key) and `112` / `TransientTransactionError` instead of Prisma `P2002` / `P2034`.
- **Task Instruction (Reconstructed Representative Prompt):** *"Migrate all controllers and Zod validators to Mongoose, validate ObjectIds with `Types.ObjectId.isValid`, and use atomic `Inventory.findOneAndUpdate` guards inside `runInTransaction`."*
- **AI Assistance Provided:** Rewrote all 5 controllers and 4 ID-bearing validators; used `$expr: { $gte: [{ $subtract: ["$physicalQty", "$reservedQty"] }, item.quantity] }` for reservation and `{ reservedQty: { $gte: quantity }, physicalQty: { $gte: quantity } }` for dispatch.
- **Changes Made:** Updated `src/controllers/*.ts`, `src/validators/*.ts`, `src/utils/auth.ts`, `src/middleware/auth.middleware.ts`.
- **Developer Review & Verification:** Checked all virtual `select` projections to ensure Mongoose `foreignField` keys (`enquiryId`, `quotationId`, `salesOrderId`) were retained so virtuals populate correctly.
- **Outcome:** Full TypeScript strict build passed with zero errors.

### Activity 7: Adapting Frontend API Integration
- **Engineering Objective:** Update frontend ID typing and production API URL handling without changing UI, CSS, or user workflows.
- **Problem Encountered:** `Enquiries.tsx`, `Inventory.tsx`, `Quotations.tsx`, and `SalesOrders.tsx` coerced `<select>` values and state with `Number(...)` and `<= 0` checks, which turn 24-character hex ObjectId strings into `NaN`. Additionally, `frontend/src/api/client.ts` unconditionally fell back to `"http://localhost:5000/api"`.
- **Task Instruction (Reconstructed Representative Prompt):** *"Update only TypeScript ID types and ID parsing in the frontend for ObjectId strings, and guard the localhost API fallback so production builds never embed `localhost:5000`."*
- **AI Assistance Provided:** Updated `types.ts` and the 4 pages (`number -> string`, `0 -> ""`) and updated `client.ts` to use `import.meta.env.DEV` for localhost fallback and strip trailing slashes from `VITE_API_BASE_URL`.
- **Changes Made:** Modified `frontend/src/types.ts`, `client.ts`, and the 4 page files.
- **Developer Review & Verification:** Ran `npm run build` (`tsc -b && vite build`) and scanned `frontend/dist/assets/*.js` to confirm zero `localhost:5000` strings in the production bundle.
- **Outcome:** Clean Vite production bundle with zero UI changes.

### Activity 8: Implementing and Checking Authentication
- **Engineering Objective:** Preserve JWT generation/verification, `bcrypt` password verification, and `ADMIN` / `SALES_USER` RBAC middleware using string `userId`.
- **Problem Encountered:** `TokenPayload` in `utils/auth.ts` and `AuthenticatedRequest` in `middleware/auth.middleware.ts` typed `userId` as `number`.
- **Task Instruction (Reconstructed Representative Prompt):** *"Update JWT `TokenPayload` and `AuthenticatedRequest` to use `userId: string` and verify `auth.controller.ts` returns the identical login response payload."*
- **AI Assistance Provided:** Updated `auth.ts`, `auth.middleware.ts`, and `auth.controller.ts` (including normalized lowercase trimmed email lookup and `user.isActive` check).
- **Changes Made:** Modified 3 auth-related files.
- **Developer Review & Verification:** Verified `401` on missing/invalid JWT, `403` when `SALES_USER` calls `ADMIN`-only routes, and `200` on valid logins in `api.test.ts` and `workflow.test.ts`.
- **Outcome:** Preserved exact JWT/RBAC security behavior.

### Activity 9: Debugging Database Seeding
- **Engineering Objective:** Ensure `backend/src/seed.ts` reliably seeds `admin@supplyflow.com` (`Admin@123`) and `sales@supplyflow.com` (`Sales@123`) and 8 products/inventories idempotently.
- **Problem Encountered:** Using `$setOnInsert` on `User.findOneAndUpdate` skipped updating `passwordHash`, `role`, and `isActive` when user documents already existed in MongoDB.
- **Task Instruction (Verbatim Session Record):** *"In backend/src/seed.ts, the admin and sales users currently use $setOnInsert, which does not update passwordHash when the users already exist. Update the seed logic so that running the seed script sets the demo users' password hashes to the correct bcrypt hashes... Preserve existing user IDs and avoid creating duplicate users."*
- **AI Assistance Provided:** Updated `seed.ts` to use `$set` for `name`, `passwordHash`, `role`, `isActive` and `$setOnInsert` for `email` with `upsert: true`.
- **Changes Made:** Modified `backend/src/seed.ts` (committed in `dfacab1`).
- **Developer Review & Verification:** Tested against pre-populated user records with broken `passwordHash` and `isActive: false`; verified IDs preserved, user count stayed `2`, and both logins returned `200 OK`.
- **Outcome:** Seed script is safe and idempotent across fresh and existing databases.

### Activity 10: Creating and Executing Tests
- **Engineering Objective:** Migrate `api.test.ts` and `workflow.test.ts` to Mongoose/ObjectIds, cover dispatch stock deduction, and validate concurrent order confirmation.
- **Problem Encountered:** Local machine had no running MongoDB daemon on port `27017` and Docker Desktop was stopped. Initial test runner using `execSync` stalled `MongoMemoryReplSet` due to blocking the parent Node event loop.
- **Task Instruction (Reconstructed Representative Prompt):** *"Update Jest tests to connect/disconnect Mongoose, look up seeded `IND-PUMP-001` dynamically, add a dispatch stock-deduction test, and run the suite against an ephemeral MongoDB replica set."*
- **AI Assistance Provided:** Rewrote `api.test.ts` and `workflow.test.ts`, switched the scratch test runner to async `spawn`, and executed `npm test` plus a parallel `Promise.all` confirm smoke check.
- **Changes Made:** Updated `backend/tests/api.test.ts` and `backend/tests/workflow.test.ts`.
- **Developer Review & Verification:** Observed `Test Suites: 2 passed, 2 total`, `Tests: 13 passed, 13 total`, and `[200, 409]` under concurrent confirmation.
- **Outcome:** Verified core ERP business logic and concurrency safety locally.

### Activity 11: Resolving Deployment Issues
- **Engineering Objective:** Prepare the project for GitHub, Render, Vercel, and MongoDB Atlas without introducing unnecessary config files.
- **Problem Encountered:** `backend/.gitignore` still referenced `/src/generated/prisma`; root `.gitignore` had Prisma DB rules; `backend/package.json` had `"main": "index.js"`; CORS did not strip trailing slashes on `FRONTEND_URL`; and `frontend/src/api/client.ts` had an unguarded `localhost` fallback. *(Developer also reported deployment issues with `VITE_API_BASE_URL` missing `/api`, Vercel/Render CORS alignment, and live login testing—see Chapter 6.)*
- **Task Instruction (Verbatim Session Record):** *"YOUR TASK IS ONLY TO FINISH AND PREPARE THE PROJECT FILES FOR DEPLOYMENT... Verify CORS configuration supports the Vercel production URL through FRONTEND_URL... Do not hardcode localhost API URLs in production code."*
- **AI Assistance Provided:** Hardened `app.ts` CORS origin parsing, guarded `localhost` fallback in `client.ts` with `import.meta.env.DEV`, cleaned `.gitignore` and `.env.example` files, and verified `frontend/dist` contained no `localhost:5000`.
- **Changes Made:** Modified `.gitignore`, `backend/.gitignore`, `backend/package.json`, `backend/src/app.ts`, `backend/.env.example`, `frontend/.env.example`, `frontend/src/api/client.ts`.
- **Developer Review & Verification:** Developer pushed commits `5cb4c59` and `dfacab1` to GitHub, configured Render (`https://supplyflow-mern-backend.onrender.com`), Vercel (`https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app/login`), and MongoDB Atlas.
- **Outcome:** Production deployments live; external hosting logs remain in developer's Render/Vercel dashboards.

### Activity 12: Updating Project Documentation
- **Engineering Objective:** Bring `README.md` up to date with MERN stack details, environment templates, replica-set transaction requirements, and Render/Vercel/Atlas instructions, and produce this AI-usage report.
- **Problem Encountered:** Legacy `README.md` contained PostgreSQL/Prisma setup commands, `fundstrom-assessment-2` folder names, and a broken link to `docs/ER-DIAGRAM.md` (actual file: `docs/SupplyFlow_ERP_ER_Diagram.md`).
- **Task Instruction (Verbatim Session Record):** *"Update README.md with: Project description, MERN technology stack, Features, Architecture, MongoDB database schema and collections, Backend local setup, Frontend local setup, Required environment variables, Production build commands, Render deployment instructions, Vercel deployment instructions, MongoDB Atlas setup and replica-set transaction requirement."*
- **AI Assistance Provided:** Updated `README.md` while preserving the historical VAPT assessment section, and created `docs/ai-usage/SUPPLYFLOW_AI_ASSISTED_DEVELOPMENT_REPORT.md` + `.pdf`.
- **Changes Made:** Updated `README.md`; created AI usage report deliverables.
- **Developer Review & Verification:** Checked for exposed secrets/credentials and verified links and command accuracy.
- **Outcome:** Repository documentation aligns with the MERN implementation.

---

## Chapter 4: AI Interaction and Prompt Engineering

Effective collaboration with Antigravity relied on structured engineering prompts rather than vague "build this" requests.

### Prompt Structuring Practices Used
1. **Providing Project Context:** Explicitly naming the current stack (`PERN -> MERN`), directory layout (`backend/`, `frontend/`), and domain entities.
2. **Defining Strict Constraints:** Specifying what *must not* change (UI, endpoints, auth/RBAC, business math, no new features).
3. **Specifying Expected Outputs:** Asking for file diffs, schema mappings, verification results, and remaining gaps.
4. **Repository-Level Investigation First:** Requiring inspection of Prisma schema, controllers, and frontend types before writing code.
5. **Incremental, Scoped Changes:** Separating migration, deployment preparation, seed bugfixing, and documentation into discrete phases.
6. **Requesting Automated Verification:** Requiring `npm run build`, `npm test`, and smoke checks rather than trusting static edits.
7. **Debugging with Exact Symptoms:** Pointing directly to the faulty behavior (`$setOnInsert` not updating `passwordHash`) and desired invariant (preserve user IDs, avoid duplicates).
8. **Enforcing Honesty & Zero Fabrication:** Explicitly prohibiting invented test results, fake URLs, or unverified tool claims.

### Representative Prompts Relevant to SupplyFlow

| # | Category | Prompt Text | Origin Label |
|---|---|---|---|
| 1 | Repository Investigation & Migration | *"First inspect the entire existing project, including Prisma schema, backend models, controllers, routes, auth, frontend API calls, and TypeScript types. Then migrate ONLY the backend database layer from PostgreSQL + Prisma to MongoDB + Mongoose without redesigning the frontend."* | **Verbatim (condensed from Session Turn 1)** |
| 2 | Concurrency & Transactions | *"Ensure inventory operations are safe and consistent. Handle concurrent stock updates properly. Use MongoDB transactions where multiple documents must be updated atomically. Document the replica-set requirement."* | **Verbatim (Session Turn 1)** |
| 3 | Schema & API Shape Preservation | *"Model the 12 Prisma entities in Mongoose so that scalar foreign keys (`productId`, `customerId`, `enquiryId`) stay as string IDs in JSON while virtual populate provides nested `product`, `customer`, and `items` objects."* | **Reconstructed Representative Prompt** |
| 4 | Frontend ID Adaptation | *"Update `frontend/src/types.ts` and page components to handle MongoDB ObjectId strings instead of `number` IDs and `Number(...)` parsing, without altering UI layout or component behavior."* | **Reconstructed Representative Prompt** |
| 5 | Verification & Smoke Checks | *"Search the entire backend for remaining Prisma references, resolve TypeScript errors, and run smoke checks for login, enquiry creation, quotation conversion, inventory reservation, cancellation, and dispatch."* | **Verbatim (condensed from Session Turn 1)** |
| 6 | Deployment Preparation | *"Finish and prepare the project files for deployment to Render and Vercel. Do not hardcode localhost API URLs in production code, verify CORS supports `FRONTEND_URL`, and verify `.gitignore` excludes `.env` and build outputs."* | **Verbatim (condensed from Session Turn 4)** |
| 7 | Environment & Hosting Boundaries | *"Inspect whether Render needs a `render.yaml` or if existing scripts suffice; do not introduce unnecessary configuration files and never include actual secrets in `.env.example`."* | **Reconstructed Representative Prompt** |
| 8 | Targeted Seed Bugfix | *"In `backend/src/seed.ts`, the admin and sales users currently use `$setOnInsert`, which does not update `passwordHash` when the users already exist. Update the seed logic to set the correct bcrypt hashes while preserving existing user IDs and avoiding duplicates."* | **Verbatim (condensed from Session Turn 5)** |
| 9 | Documentation Alignment | *"Update `README.md` with MERN architecture, MongoDB collections, local setup, production build commands, Render/Vercel instructions, and MongoDB Atlas replica-set requirements without deleting historical VAPT notes."* | **Reconstructed Representative Prompt** |
| 10 | Evidence-Grounded Reporting | *"Investigate actual project evidence and create `SUPPLYFLOW_AI_ASSISTED_DEVELOPMENT_REPORT` documenting Antigravity usage. Never fabricate Code0 usage, screenshots, logs, or productivity percentages, and list claims requiring confirmation."* | **Verbatim (condensed from Session Turn 7)** |

---

## Chapter 5: Human-in-the-Loop Development

```mermaid
flowchart LR
    D1["Developer Defines<br/>Requirements & Constraints"] --> A1["Antigravity Inspects Repo<br/>& Proposes Implementation"]
    A1 --> D2["Developer Reviews Diffs,<br/>Schemas & Architecture"]
    D2 --> A2["Antigravity Runs Local<br/>Builds & Jest Suite"]
    A2 --> D3["Developer Commits, Pushes &<br/>Configures Render / Vercel / Atlas"]
    D3 --> D4["Developer Tests Live App<br/>(Browser Network Tab & Host Logs)"]
    D4 -->|Issue Found| D1
    D4 -->|Verified| D5["Production Ready"]
```

### Why AI-Generated Code Was Not Blindly Accepted
AI models optimize for plausible local patterns, which can introduce subtle cross-system defects if accepted without verification:
- **ObjectId vs Integer Type Assumptions:** Replacing Prisma with Mongoose naturally changes IDs to 24-character hex strings, which would silently produce `NaN` in React forms unless the frontend was cross-checked.
- **Mongoose `populate()` Overwrite Trap:** Standard Mongoose references overwrite the scalar ID field with the populated object unless virtual populate fields are used.
- **Transaction Session Pitfalls:** Mongoose transactions silently execute outside a transaction if `.session(session)` is omitted on a query, or throw if `Model.create(doc, { session })` is called without array syntax.
- **Upsert Semantics (`$setOnInsert` vs `$set`):** An initial upsert implementation using `$setOnInsert` appeared correct on empty databases during initial tests, yet failed on pre-existing user records until explicitly caught and fixed.
- **Hosting Environment Specifics:** Render `PORT`, Vercel build-time `VITE_API_BASE_URL` injection, trailing slashes, and `/api` routing prefixes can only be conclusively proven against the live deployed environment.

### Developer Supervision Activities
- **Reviewed Generated Code:** Audited Mongoose schemas, virtuals, controller error mappings, and git diffs prior to committing `5cb4c59` and `dfacab1`.
- **Checked Architecture Decisions:** Validated separate item collections + virtuals and `runInTransaction` replica-set design against ER requirements.
- **Inspected Database Models:** Verified unique constraints (`email`, `productCode`, `enquiryNumber`, `quotationNumber`, `orderNumber`, `dispatchNumber`, `productId` on `Inventory`, and composite item indexes).
- **Verified Authentication Behavior:** Confirmed JWT payload `userId` string handling, `bcrypt.compare`, and `401`/`403` RBAC responses.
- **Examined API Responses:** Checked quotation calculation totals (`37000`, `1850`, `35150`, `6327`, `41477`), virtual fields, and explicit `select` projections.
- **Ran Backend & Frontend Builds:** Verified `tsc` (`backend`) and `tsc -b && vite build` (`frontend`) succeeded cleanly.
- **Executed Automated Tests:** Verified all 13 tests across `api.test.ts` and `workflow.test.ts` plus concurrent reservation smoke tests.
- **Inspected Browser Network Requests, Render Logs, Env Vars & Live App:** Performed by the developer against the live Vercel (`https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app/login`) and Render (`https://supplyflow-mern-backend.onrender.com`) deployments *(external to the local workspace; see Evidence & Confirmation section)*.

---

## Chapter 6: AI-Assisted Debugging Case Studies

### Case Study Summary Table

| # | Case | Root Cause | Resolution | Evidence Basis |
|---|---|---|---|---|
| 1 | Seed script not updating existing demo passwords | `$setOnInsert` skips existing documents | Moved `passwordHash`, `name`, `role`, `isActive` to `$set` | Verified in git commit `dfacab1` & local test |
| 2 | MongoDB transaction & replica-set requirement | Multi-document transactions require replica set (`rs0`/Atlas) | Used `session.withTransaction`, atomic `findOneAndUpdate`, documented `rs0`/Atlas | Verified in `transaction.ts`, `salesOrder.controller.ts`, `MongoMemoryReplSet` |
| 3 | Frontend API base URL missing `/api` prefix | Backend mounts all routes under `/api/*` | Documented `/api` suffix in `.env.example` & `README.md`; configured Vercel env var | Code verified in `app.ts` & `client.ts`; live Vercel fix requires confirmation |
| 4 | CORS mismatch between Vercel & Render URLs | Exact string mismatch / trailing slash in `FRONTEND_URL` | Normalized trailing slashes & comma-separated origins in `app.ts` | Code verified in `app.ts`; live Render env fix requires confirmation |
| 5 | Vercel `VITE_API_BASE_URL` configuration | Vite bakes `VITE_*` vars at build time; hardcoded localhost fallback in prod | Guarded localhost fallback behind `import.meta.env.DEV`; trimmed slashes | Code verified in `client.ts` & `dist/`; Vercel redeploy requires confirmation |
| 6 | Production login verification | Depended on seeded bcrypt hashes in Atlas + `VITE_API_BASE_URL` + CORS | Seed fix (`dfacab1`) + env alignment + live login check | Local login verified (`200 OK`); live prod check requires confirmation |

---

### Case 1: Database Seed Script Behavior and Updating Existing Demo Users
- **Initial Symptom:** Running `npm run seed` against a database that already contained `admin@supplyflow.com` or `sales@supplyflow.com` did not update their `passwordHash` values, leaving stale or invalid hashes intact.
- **Investigation:** Inspected `backend/src/seed.ts` lines 16–42. Both `User.findOneAndUpdate` calls placed all user attributes inside `$setOnInsert`.
- **Root Cause:** In MongoDB, `$setOnInsert` only applies fields when an upsert inserts a brand-new document; when a matching `email` already exists, `$setOnInsert` is a no-op.
- **AI-Assisted Reasoning:** Antigravity identified that moving `name`, `passwordHash`, `role`, and `isActive` into `$set` while keeping `email` in `$setOnInsert` (matching the existing `Product` upsert pattern on lines 110–128 of `seed.ts`) updates password hashes on existing records while preserving `_id` and avoiding duplicates.
- **Developer Action:** Reviewed the diff in `backend/src/seed.ts` and committed it as `dfacab1` (`Fix demo user password seeding`).
- **Final Verification:** Verified locally by pre-inserting both demo users with `"broken_hash"`, `isActive: false`, and swapped roles, running `npm run seed`, confirming original `id` values were preserved and user count remained `2`, verifying `POST /api/auth/login` returned `200 OK` for `Admin@123` and `Sales@123`, and passing `npm run build` and `npm test` (`13/13`).

### Case 2: MongoDB Transaction and Replica Set Requirements
- **Initial Symptom:** Multi-document workflows (`createEnquiry`, `createQuotation`, `convertQuotationToSalesOrder`, `confirmSalesOrder`, `cancelSalesOrder`, `dispatchSalesOrder`) require atomic rollback if any step fails (such as insufficient stock on the second line item). Additionally, local `npm test` initially failed with `MongoNetworkTimeoutError` when `execSync` blocked the parent Node event loop hosting `MongoMemoryReplSet`.
- **Investigation:** Inspected MongoDB transaction requirements and `SalesOrder` inventory transitions. Confirmed standalone `mongod` instances do not support `session.withTransaction`, and synchronous child execution stalled the in-process replica set.
- **Root Cause:** MongoDB multi-document ACID transactions require a replica set oplog (`rs0` locally or MongoDB Atlas). Inside transactions, stock checks also require atomic filter predicates (`$expr` / `$gte`) so concurrent requests cannot double-reserve stock.
- **AI-Assisted Reasoning:** Implemented `runInTransaction` in `backend/src/utils/transaction.ts`, paired with atomic `Inventory.findOneAndUpdate` guards in `salesOrder.controller.ts`, switched the local test harness to async `spawn`, and documented replica-set requirements in `.env.example` and `README.md`.
- **Developer Action:** Reviewed transaction boundaries and provisioned MongoDB Atlas (which runs as a replica set by default) for production.
- **Final Verification:** Verified locally against `MongoMemoryReplSet` (`rs0`): Jest suite passed `13/13`, and a parallel `Promise.all` confirmation test on two orders competing for insufficient stock returned `[200, 409]` with consistent final inventory.

### Case 3: Incorrect Frontend API Base URL Missing the `/api` Prefix
- **Initial Symptom:** *(Developer-reported deployment symptom)* Frontend API requests to the Render backend returned `404` when `VITE_API_BASE_URL` omitted the `/api` path segment.
- **Investigation:** Inspected `backend/src/app.ts` and `frontend/src/api/client.ts`. All Express routers in `app.ts` are mounted under `/api/*` (`/api/auth`, `/api/enquiries`, `/api/quotations`, `/api/sales-orders`, `/api/inventory`), whereas Axios calls relative paths like `api.post("/auth/login")`.
- **Root Cause:** If `VITE_API_BASE_URL` is set to `https://supplyflow-mern-backend.onrender.com` instead of `https://supplyflow-mern-backend.onrender.com/api`, Axios calls `/auth/login` instead of `/api/auth/login`.
- **AI-Assisted Reasoning:** Antigravity documented the mandatory `/api` suffix explicitly in `frontend/.env.example` and `README.md`, and normalized trailing slashes (`replace(/\/+$/, "")`) in `frontend/src/api/client.ts` so double slashes (`//auth/login`) cannot occur.
- **Developer Action:** Developer inspected browser Network requests and updated `VITE_API_BASE_URL` on Vercel to include `/api` *(requires developer confirmation of exact Vercel change timestamp/value)*.
- **Final Verification:** Local `frontend/dist` build verified cleanly; live production routing requires developer confirmation on the Vercel deployment.

### Case 4: CORS Mismatch Between Vercel and Render URLs
- **Initial Symptom:** *(Developer-reported deployment symptom)* Cross-origin browser requests from the Vercel frontend to Render failed CORS validation when `FRONTEND_URL` did not match the exact deployed Vercel origin (e.g., trailing slash or preview vs production URL).
- **Investigation:** Inspected `backend/src/app.ts` CORS configuration. Originally `cors({ origin: process.env.FRONTEND_URL || "http://localhost:5173" })` performed an exact single-string comparison.
- **Root Cause:** Browser `Origin` headers never include a trailing slash, and multi-origin or trailing-slash values in `FRONTEND_URL` fail strict single-string equality.
- **AI-Assisted Reasoning:** Updated `backend/src/app.ts` to split `FRONTEND_URL` by commas, trim whitespace, and strip trailing slashes (`origin.trim().replace(/\/+$/, "")`) before matching incoming `Origin` headers.
- **Developer Action:** Developer examined Render logs / browser CORS errors and set `FRONTEND_URL` on Render to the deployed Vercel origin (`https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app`) *(requires developer confirmation)*.
- **Final Verification:** Code compiled cleanly in `backend/dist/app.js`; live cross-origin verification requires developer confirmation.

### Case 5: Vercel `VITE_API_BASE_URL` Configuration
- **Initial Symptom:** *(Developer-reported deployment symptom / pre-deployment audit)* Frontend builds without `VITE_API_BASE_URL` configured at build time fell back to `"http://localhost:5000/api"`, causing deployed browser sessions to attempt calls to the user's local machine.
- **Investigation:** Inspected `frontend/src/api/client.ts` line 4 and `frontend/dist/` bundle output.
- **Root Cause:** Vite inlines `import.meta.env.VITE_*` values statically at **build time** (not runtime), and the unconditional `|| "http://localhost:5000/api"` fallback embedded `localhost` into production bundles.
- **AI-Assisted Reasoning:** Antigravity restricted the `localhost:5000/api` fallback in `client.ts` to `import.meta.env.DEV` only, added a production console error if `baseURL` is empty, and documented that Vercel must be redeployed after changing `VITE_API_BASE_URL`.
- **Developer Action:** Developer configured `VITE_API_BASE_URL` in Vercel project settings and triggered a fresh Vercel build/deployment *(requires developer confirmation)*.
- **Final Verification:** Verified via `Select-String` that `frontend/dist/assets/*.js` contains zero `localhost:5000` strings after `npm run build`.

### Case 6: Production Login Verification
- **Initial Symptom:** *(Developer-reported verification milestone)* Validating end-to-end authentication (`POST /api/auth/login`) between the deployed Vercel frontend, Render backend, and MongoDB Atlas database.
- **Investigation:** Confirmed three prerequisites for production login: (1) valid bcrypt hashes seeded in MongoDB Atlas via `seed.ts`, (2) `VITE_API_BASE_URL` pointing to `https://supplyflow-mern-backend.onrender.com/api`, and (3) `FRONTEND_URL` on Render allowing `https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app`.
- **Root Cause:** Any mismatch in seeded hashes, `JWT_SECRET`, CORS origin, or `/api` prefix prevents `POST /api/auth/login` from returning a `200 OK` JWT payload.
- **AI-Assisted Reasoning:** Fixed `seed.ts` (`$set` password update), verified `auth.controller.ts` login response shape, and ran local `api.test.ts` + `verify-seed-update.js` login checks.
- **Developer Action:** Developer re-seeded / redeployed Render and tested login on the live Vercel URL (`https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app/login`) *(live result requires developer confirmation)*.
- **Final Verification:** Local automated tests confirmed `POST /api/auth/login` (`200 OK`) for both `admin@supplyflow.com` and `sales@supplyflow.com`; live production login verification rests with the developer.

---

## Chapter 7: AI Contribution vs Developer Contribution

| Task | AI Contribution (Antigravity) | Developer Contribution | Verification Method |
|---|---|---|---|
| Codebase & Prisma Audit | Read all backend/frontend files; flagged numeric IDs, `Decimal` strings, and transaction boundaries | Defined scope constraints and approved migration plan | Manual inspection of plan & source files |
| Mongoose Schema Modeling | Authored 12 models, `schemaOptions.ts`, virtuals, and compound indexes | Reviewed constraints, collection names, and API field preservation | `tsc` compilation + schema review |
| DB Connection & Transactions | Implemented `db.ts`, `transaction.ts`, and `server.ts` startup connect | Verified replica-set design and provisioned MongoDB Atlas | `MongoMemoryReplSet` transaction tests |
| Controllers, Auth & Validators | Migrated 5 controllers, JWT/middleware types, and Zod ObjectId validators | Audited business rules, RBAC, and error codes | `npm run build` + Jest `api.test.ts` & `workflow.test.ts` |
| Frontend ObjectId Adaptation | Updated `types.ts`, 4 React pages (`string` IDs), and `client.ts` prod guard | Reviewed diff to ensure zero UI/layout changes | `tsc -b && vite build` + bundle `localhost` scan |
| Seed Script & Bugfix (`dfacab1`) | Migrated seed to Mongoose; updated `$setOnInsert` to `$set` on user upserts | Identified existing-user password bug and triggered fix/commit | Pre-populated DB seed test + `POST /api/auth/login` (`200 OK`) |
| Automated & Concurrency Tests | Updated `api.test.ts` and `workflow.test.ts`; ran parallel confirm smoke test | Reviewed test coverage and accepted assertions | `jest --runInBand` (`13/13` passed) & `Promise.all` (`[200, 409]`) |
| GitHub, Render, Vercel & Atlas | Hardened CORS, `.gitignore`, `.env.example`, and deployment docs | Created GitHub repo, pushed commits, set Render/Vercel/Atlas env vars, tested live app | Local build/bundle checks + developer live testing |
| Documentation & AI Report | Updated `README.md` and drafted this evidence-grounded report | Supplied live URLs and confirms external hosting observations | File inspection & cross-check against git/transcript |

---

## Chapter 8: Responsible AI Usage

1. **Code Review Over Blind Acceptance:** Every generated model, controller, and frontend edit was inspected against existing business rules before acceptance.
2. **Security & RBAC Preservation:** Maintained `authenticate` and `authorize("ADMIN")` / `authorize("SALES_USER")` middleware boundaries, `bcrypt` hashing, `isActive` checks, and minimal `select` projections.
3. **Secret Management:** Never placed real MongoDB Atlas passwords, `JWT_SECRET` values, or API tokens into `.env.example`, `README.md`, or committed files; verified `.gitignore` excludes `.env` and `.env.*` (with `!.env.example` exception) and confirmed no `.env` files exist in the repository.
4. **Avoiding Hardcoded Local URLs in Production:** Removed `http://localhost:5000/api` from production Vite builds via `import.meta.env.DEV` gating in `frontend/src/api/client.ts`.
5. **Test-Driven Verification:** Validated every code phase using TypeScript strict compilation (`tsc`), Vite production bundling, Jest + Supertest integration tests, and concurrent reservation checks.
6. **Avoiding Hallucinated Details:** Refused to fabricate Code0 activity logs, demo video URLs, screenshots, or Render/Vercel server logs; explicitly marked unverified external observations as requiring developer confirmation.
7. **Developer Ownership & Accountability:** The developer owned all architectural approvals, git commits (`5cb4c59`, `dfacab1`), cloud credentials, and final production sign-off.

---

## Chapter 9: Impact of AI Assistance

Qualitative engineering benefits observed in this project (without fabricating numerical time-savings or productivity percentages):
- **Faster Repository Understanding:** Inspecting 74 project files and cross-referencing Prisma relations against frontend React state and tests surfaced breaking ID assumptions early.
- **Structured Implementation:** Separating schema modeling, transaction utilities, controller updates, and frontend type adaptation kept diffs minimal and reviewable.
- **Easier Debugging:** Isolating root causes—such as MongoDB `$setOnInsert` behavior on existing users, Mongoose virtual `foreignField` projection requirements, and Vite build-time env behavior—reduced trial-and-error cycles.
- **Improved Testing Workflow:** Migrating and expanding the automated Jest suite alongside a replica-set concurrency check provided objective verification of stock safety.
- **Clearer Documentation:** Kept `README.md`, `.env.example`, and deployment instructions synchronized with the actual codebase.

---

## Chapter 10: Lessons Learned

1. **Prompt Specificity Matters:** Providing explicit constraints ("database layer only", "preserve endpoints", "do not redesign UI") prevented unnecessary AI refactoring.
2. **Developer Supervision Is Mandatory:** AI-generated `$setOnInsert` upsert code passed initial fresh-database tests yet failed on re-seeded existing records—demonstrating why edge-case review is essential.
3. **Know AI Limitations Across Environment Boundaries:** AI can verify code and local builds, but cannot inspect private cloud dashboards (Render logs, Vercel build env settings, MongoDB Atlas IP allowlists) without developer input.
4. **Automated Tests Catch Integration Mismatches Early:** Running Jest + Supertest against a real MongoDB replica set caught serialization, populate projection, and transaction details immediately.
5. **AI Supports Engineering Judgment—It Does Not Replace It:** Sound software architecture (atomic inventory updates, RBAC enforcement, secret hygiene) still depends on human engineering discipline.

---

## Chapter 11: Conclusion

The migration and deployment preparation of **SupplyFlow-MERN** demonstrates a practical, disciplined **human-in-the-loop** AI engineering workflow using **Antigravity**. Antigravity accelerated codebase analysis, Mongoose schema conversion, controller/test migration, and documentation updates, while the developer retained full control over architectural decisions, code review, git commits (`5cb4c59`, `dfacab1`), cloud deployment on Render, Vercel, and MongoDB Atlas, and production verification. Every claim in this report is grounded in verified repository evidence, with external hosting observations clearly separated for developer confirmation.

---

## Verification Workflow Diagram

```mermaid
flowchart TD
    V1["Static Checks<br/>(No Prisma Refs, No .env, No Prod Localhost)"] --> V2["TypeScript & Vite Builds<br/>(backend: tsc, frontend: tsc -b && vite build)"]
    V2 --> V3["Seed Verification<br/>(Fresh + Pre-populated User ID & Login Check)"]
    V3 --> V4["Automated Jest Suite<br/>(api.test.ts + workflow.test.ts: 13/13)"]
    V4 --> V5["Concurrency Smoke Check<br/>(Parallel Confirm -> 200 & 409)"]
    V5 --> V6["Developer Live Verification<br/>(Vercel + Render + MongoDB Atlas)"]
```

---

## Evidence Appendix

### A. Evidence Directly Verified in Workspace & Antigravity Records
- **Git Commit History (`git log --stat`):**
  - `5cb4c59` (2026-12-18 23:04:57 +0530): *"Initial commit: Migrate SupplyFlow to MERN stack"* (74 files)
  - `dfacab1` (2026-12-18 23:39:37 +0530): *"Fix demo user password seeding"* (`backend/src/seed.ts`)
- **Antigravity Conversation Record:** Session `383172a4-55d6-4806-8a30-7a40bff8633e` (`transcript.jsonl` and session tool execution outputs).
- **Source & Config Files Inspected:**
  - `backend/src/config/db.ts`, `backend/src/utils/transaction.ts`, `backend/src/app.ts`, `backend/src/server.ts`, `backend/src/seed.ts`
  - `backend/src/models/*.ts`, `backend/src/controllers/*.ts`, `backend/src/middleware/*.ts`, `backend/src/validators/*.ts`, `backend/src/routes/*.ts`
  - `frontend/src/types.ts`, `frontend/src/api/client.ts`, `frontend/src/pages/*.tsx`, `frontend/vercel.json`
  - `.gitignore`, `backend/.gitignore`, `backend/.env.example`, `frontend/.env.example`, `README.md`
- **Build & Test Results Directly Observed:**
  - `cd backend && npm run build` (`tsc`): Passed (exit code `0`) after final backend edit (`dfacab1`).
  - `cd frontend && npm run build` (`tsc -b && vite build`): Passed (exit code `0`, 105 modules); `frontend/dist/assets/*.js` verified free of `localhost:5000`.
  - `cd backend && npm test` (`jest --runInBand` against `MongoMemoryReplSet` `rs0`): **2 test suites passed, 13 tests passed**.
  - Seed ID-preservation & login check: Verified existing user IDs preserved, user count `2`, and `POST /api/auth/login` returned `200 OK` for both demo accounts.
  - Concurrency smoke check (run prior to `dfacab1` against compiled `dist/app.js` on `rs0`): Parallel `confirm` requests returned `[200, 409]` with consistent inventory (`physicalQty: 4, reservedQty: 0, availableQty: 4`).
  - Static scans: Confirmed zero Prisma/PostgreSQL references in `backend/src/`, `backend/tests/`, `backend/package.json`, `frontend/src/`, and `.gitignore`; confirmed no `.env` files in repository.

### B. Missing Evidence (Not Present in Local Workspace)
- Pre-migration PERN commit history (workspace git history starts at MERN initial commit `5cb4c59`).
- Render build/runtime log exports and Render dashboard environment screenshots.
- Vercel build log exports and Vercel environment variable screenshots.
- MongoDB Atlas cluster/network configuration screenshots.
- Browser DevTools Network tab captures from live production debugging.
- Demo video file/link and UI screenshots (not present in `docs/`).

### C. Claims Requiring Developer Confirmation
1. Exact sequence and timestamps of the Vercel `VITE_API_BASE_URL` (missing `/api`) fix and Render `FRONTEND_URL` CORS fix performed in your hosting dashboards.
2. Confirmation that live login (`admin@supplyflow.com` / `sales@supplyflow.com`) and end-to-end ERP workflows were manually verified on `https://frontend-4ajf36bvi-subratgupta0506s-projects.vercel.app/login` against `https://supplyflow-mern-backend.onrender.com`.
3. Confirmation of whether `docs/SupplyFlow_ERP_ER_Diagram.md` (which still depicts integer PK/FK types from the original design) and `docs/postman/SupplyFlow_ERP_Postman_Collection.json` (sample `productId: 1`) are intentionally kept as historical reference or should be updated later.

