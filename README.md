# OpsPulse - Service Status & Incident Command Center

## 1. Project Name & Description

**OpsPulse** is a full-stack MERN **Service Status & Incident Management Command Center** built for engineering and DevOps teams.

### Problem Solved
During production outages, teams frequently lose visibility across scattered chat threads, issue trackers, and static status pages that fall out of sync. **OpsPulse** unifies monitored cloud services and incident timelines into one live command center and **automatically synchronizes service health** based on active incident severity:

- Opening a `Critical` incident automatically transitions the linked service to **`Major Outage`**.
- Opening a `High` or `Medium` incident sets the service to **`Degraded`** (while preserving **`Major Outage`** if an open `Critical` incident exists).
- Resolving all open incidents automatically restores the service to **`Operational`**, stamps `resolvedAt`, and calculates **Mean Time to Resolution (MTTR)** via MongoDB aggregation.

---

## 2. Features & Functionality

- **Operations Command Center Dashboard:**
  - Live system health banner (`All Operational` / `Partial Degradation` / `Major Outage`) with automatic 30-second background polling.
  - Real-time KPI summary cards (System Health %, Active Incidents, Critical Alerts, Average MTTR) powered by MongoDB `$group` aggregation.
  - **Fleet Health Distribution Donut Chart** (SVG) & **Incident Severity Breakdown** bar visualization.
  - **30-Day Uptime History Bars** per service with per-day hover tooltips and SLA percentage.
  - **Quick Report Incident Modal** directly from the Dashboard, **Dark / Light Theme Toggle**, and non-blocking **Toast Notifications**.
- **Monitored Services Management:**
  - Full CRUD for cloud services across `Production` and `Staging` environments.
  - Manual status overrides and cascading cleanup of linked incidents when deleting a service.
- **Incident Lifecycle & Timeline:**
  - Multi-filter incident log (`status`, `severity`, `service`, and regex-safe text search across title and description).
  - Detailed incident view with chronological timeline updates (`Investigating` -> `Identified` -> `Monitoring` -> `Resolved`) and **1-Click Quick Resolve**.
  - Automatic resolution duration calculation (`durationMinutes`) and clean state reset when an incident is reopened.
- **Security, Validation & Error Handling:**
  - JWT Bearer authentication with `bcryptjs` password hashing (`10` salt rounds); public read-only status visibility with JWT-protected write endpoints.
  - Strict `Zod` payload validation (stripping untrusted fields and trimming inputs) and centralized Express error handling returning consistent `{ success: false, message, errors }` responses (`400`, `401`, `404`, `409`, `500`).

---

## 3. Technologies Used

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, React Router v6, Tailwind CSS v4, Axios, Lucide React |
| **Backend** | Node.js (v22), Express.js 4, Mongoose 8, Zod, JSON Web Tokens (`jsonwebtoken`), `bcryptjs`, Helmet, CORS, Morgan |
| **Database** | MongoDB 7 (Docker Compose container or MongoDB Atlas) |
| **Testing** | Jest, Supertest (12 integration tests against an isolated `opspulse_test` database) |
| **AI Tool** | Frigga Cloud **Code0 (`frigga.code0`)** VS Code Extension |

---

## 4. Application Architecture

~~~mermaid
flowchart LR
    UI["React 18 + Vite + Tailwind v4<br/>(Dashboard, Services, Incidents, Timeline)"]
    API["Express.js REST API<br/>(Helmet, CORS, JWT Auth, Zod Validate)"]
    CTRL["Controllers & Status Engine<br/>(recalculateServiceStatus + MTTR)"]
    DB[("MongoDB 7<br/>Users | Services | Incidents")]

    UI -->|Axios + JWT Bearer| API
    API --> CTRL
    CTRL -->|Mongoose ODM + Aggregation| DB
~~~

### Repository Structure

~~~text
opspulse/
|-- docker-compose.yml              # One-command MongoDB 7 local setup
|-- docs/                           # Application, test & CodeZero screenshots
|-- server/
|   |-- .env.example
|   |-- package.json
|   |-- src/
|   |   |-- app.js                  # Express app (exported cleanly for Supertest)
|   |   |-- server.js               # Entry point (MongoDB connect + HTTP listen)
|   |   |-- seed.js                 # Demo data seeder (npm run seed)
|   |   |-- config/db.js            # Mongoose connection helper
|   |   |-- models/                 # User, Service, Incident + Zod schemas
|   |   |-- controllers/            # Auth, Service, Incident, Dashboard controllers
|   |   |-- routes/                 # Modular REST routers
|   |   `-- middleware/             # JWT auth, Zod validate, centralized errorHandler
|   `-- tests/
|       `-- api.test.js             # 12 Jest + Supertest API integration tests
`-- client/
    |-- .env.example
    |-- vite.config.js
    `-- src/
        |-- api/client.js           # Axios instance + auth interceptor + error parser
        |-- context/                # AuthContext, ThemeContext (Dark/Light), ToastContext
        |-- components/             # Navbar, KpiCards, StatusBadge, AnalyticsWidgets
        `-- pages/                  # Dashboard, Services, Incidents, IncidentDetail, Auth
~~~

### REST API Reference

| Method | Endpoint | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | API health check |
| `POST` | `/api/auth/register` | Public | Register engineer account & issue JWT |
| `POST` | `/api/auth/login` | Public | Case-insensitive login & issue JWT |
| `GET` | `/api/auth/me` | JWT | Fetch authenticated user profile |
| `GET` | `/api/services` | Public | List monitored services with owner info |
| `POST` | `/api/services` | JWT | Create service (`owner` derived from JWT) |
| `PATCH` / `DELETE` | `/api/services/:id` | JWT | Update service / delete service + cascade linked incidents |
| `GET` | `/api/incidents` | Public | Filter incidents (`status`, `severity`, `service`, `search`) |
| `GET` | `/api/incidents/:id` | Public | Get incident details with populated timeline |
| `POST` | `/api/incidents` | JWT | Log incident & recalculate linked service status |
| `PATCH` | `/api/incidents/:id` | JWT | Update incident fields & recalculate status |
| `POST` | `/api/incidents/:id/updates` | JWT | Post timeline update, transition status & compute MTTR |
| `DELETE` | `/api/incidents/:id` | JWT | Delete incident & recalculate service status |
| `GET` | `/api/dashboard/stats` | Public | Aggregated KPIs (health %, active/critical counts, avg MTTR) |

---

## 5. Setup & Installation Instructions

### Prerequisites
- **Node.js** v18+ (developed on v22.23.2)
- **MongoDB** (Docker Desktop for local MongoDB 7 via Docker Compose, or a free MongoDB Atlas connection string)

### Installation

~~~bash
# 1. Clone the repository
git clone https://github.com/sid23git/opspulse.git
cd opspulse

# 2. Start MongoDB locally via Docker Compose (skip if using MongoDB Atlas)
docker compose up -d

# 3. Install backend dependencies and create environment file
cd server
cp .env.example .env
npm install

# 4. Install frontend dependencies and create environment file
cd ../client
cp .env.example .env
npm install
~~~

### Environment Variables

**`server/.env`** (copied from `server/.env.example`):
~~~env
PORT=5000
MONGO_URI=mongodb://localhost:27017/opspulse
JWT_SECRET=dev_secret_change_me
CLIENT_URL=http://localhost:5173
~~~

**`client/.env`** (copied from `client/.env.example`):
~~~env
VITE_API_URL=http://localhost:5000/api
~~~

---

## 6. Instructions to Run the Application

### 1. Seed Demo Data (Recommended)
~~~bash
cd server
npm run seed
~~~
Seeds 4 monitored cloud services, 3 realistic incidents, and a demo engineer account:
- **Email:** `demo@opspulse.dev`
- **Password:** `Demo@1234`

### 2. Run the Backend Server (`http://localhost:5000`)
~~~bash
cd server
npm run dev
~~~

### 3. Run the React Frontend (`http://localhost:5173`)
In a second terminal:
~~~bash
cd client
npm run dev
~~~
Open `http://localhost:5173` in your browser and click **Sign in -> Auto-fill** to test authenticated workflows immediately.

### 4. Run Automated API Integration Tests
With MongoDB running:
~~~bash
cd server
npm test
~~~
Executes **12 Jest + Supertest integration tests** against an isolated `opspulse_test` database without affecting development data.

---

## 7. Screenshots & Demonstration

### Operations Command Center (Dark Mode)
![OpsPulse Dashboard](docs/dashboard.png)

### Service Health & 30-Day Uptime History (Dark Mode)
![30-Day Uptime Bars](docs/uptime.png)

### Monitored Services Management (Light Mode)
![Monitored Services](docs/services.png)

### Filterable Incidents Log & Timeline
![Incidents Page](docs/incidents.png)

### Automated Integration Tests (12/12 Passing)
![Jest Supertest Results](docs/tests.png)

### CodeZero (`frigga.code0`) Plan-First Workflow
![CodeZero Planning Session](docs/codezero.png)

---

## 8. AI Development Experience (Code0 / CodeZero)

During development, I installed and used **Frigga Cloud's Code0 (`frigga.code0` / CodeZero AI IDE)** VS Code extension connected via OpenRouter's free-model provider.

### Reflection
- **Strengths:** CodeZero's **plan-first (`asks first`) workflow** proved valuable - generating a structured implementation plan (`build-opspulse-backend-plan.md`) before touching files made it easy to catch architectural flaws before code generation began.
- **Why Independent Verification Mattered:** Auditing and running CodeZero's generated 22-file backend uncovered several real production bugs (a non-existent npm dependency version, an unprotected `/api/auth/me` route that crashed at runtime, body-spoofable user IDs, incomplete status-sync on timeline updates, and controllers bypassing centralized error handling). Fixing these defects and verifying them with automated integration tests turned the scaffold into a reliable backend.
- **Transparent Scope Note:** After scaffolding the 22-file backend, OpenRouter's free tier reached its 50 requests/day limit. I then independently hardened the backend, wrote the 12-case Jest + Supertest test suite, configured Docker Compose, and built the React + Tailwind Command Center frontend.

---

## 9. Specific Tasks Where Code0 Was Used

### Activity 1: Backend Architecture & Implementation Planning
- **Goal:** Design a clean, testable CommonJS Express + MongoDB backend separating `app.js` and `server.js` for Supertest integration testing.
- **How Code0 helped:** Generated a 17-step architectural plan (`build-opspulse-backend-plan.md`) mapping models, controllers, routes, middleware, and `.env.example`.
- **What I independently verified:** Reviewing the plan prior to approval caught three architectural mistakes: (1) `app.js` was planned to call `app.listen()` in addition to `server.js`, which would cause port conflicts during Supertest runs; (2) Zod validation middleware was planned globally in `app.js` instead of per write route; and (3) `GET /api/dashboard/stats` and JWT auth on incident write routes were missing. I provided explicit corrections before approving the plan.
- **Final outcome:** Clean 22-file backend folder structure with clear separation of concerns.

### Activity 2: Mongoose Data Modeling & Zod Request Validation Schemas
- **Goal:** Implement `User`, `Service`, and `Incident` MongoDB schemas paired with strict Zod payload validation.
- **How Code0 helped:** Generated all three Mongoose models (`User.js`, `Service.js`, `Incident.js`) with enums, unique indexes, and timestamps, plus matching Zod schemas (`userSchema.zod.js`, `serviceSchema.zod.js`, `incidentSchema.zod.js`) and `validate.js`.
- **What I independently verified:** Code review revealed a security and UX flaw: `serviceCreateSchema`, `incidentCreateSchema`, and `incidentUpdateAddSchema` required `owner` and `createdBy` inside `req.body` instead of reading `req.user.id` from the verified JWT. Additionally, `validate.js` discarded `schema.parse(req.body)` output (losing `.trim()` and default values), and `Incident.js` left `durationMinutes` calculation as a TODO comment. I removed client-supplied actor IDs from schemas, updated `validate.js` to use `safeParse` + `next(result.error)`, and implemented automatic `durationMinutes` calculation and reopen reset logic inside the `Incident` pre-save hook.
- **Final outcome:** Secure JWT-derived ownership and consistent sanitized validation on all write endpoints.

### Activity 3: Express REST Controllers, JWT Auth & Service-Status Recalculation
- **Goal:** Build REST endpoints for auth, services, incidents, dashboard stats, and automatic service-status synchronization (`Operational` / `Degraded` / `Major Outage`).
- **How Code0 helped:** Implemented `authController.js`, `serviceController.js`, `incidentController.js` (including `recalculateServiceStatus`), `dashboardController.js`, `auth.js`, `errorHandler.js`, and all route files.
- **What I independently verified:** Running `npm install` and auditing every endpoint caught five concrete bugs:
  1. `server/package.json` specified a non-existent package version `jsonwebtoken@^9.0.7` (`ETARGET`), fixed to `^9.0.2`.
  2. `GET /api/auth/me` in `authRoutes.js` omitted `authMiddleware`, causing `req.user.id` to crash at runtime.
  3. `addIncidentUpdate` appended timeline messages without updating `incident.status`, calculating `durationMinutes`, or calling `recalculateServiceStatus`.
  4. Every controller's `catch` block manually returned `res.status(500)` instead of forwarding errors via `next(err)`, rendering `errorHandler.js` unreachable and returning `500` on invalid ObjectIds (`CastError`) and duplicate keys (`11000`).
  5. Deleting a service left orphan incidents in MongoDB, and search queries did not escape regex metacharacters.
- **Final outcome:** Refactored all controllers to delegate errors to `errorHandler.js` (`400`/`401`/`404`/`409`), fixed status-sync and cascading deletion, upgraded dashboard MTTR to MongoDB `$group` aggregation, and proved every path with **12 passing Jest + Supertest integration tests**.

---

## Known Limitations & Future Improvements

- **30-Day Uptime Bars:** Current 30-day uptime strips reflect live service health and tracked incident activity; full historical minute-by-minute SLA monitoring would require a background health-check worker persisting time-series ping snapshots.
- **Real-Time Updates:** The dashboard currently polls every 30 seconds; upgrading to WebSockets (`Socket.io`) or Server-Sent Events (SSE) would stream incident updates in sub-second real time.
- **Role-Based Access Control (RBAC):** While the `User` model tracks `engineer` and `admin` roles, destructive endpoints (such as deleting Production services) currently allow any authenticated user and can be further restricted to `admin` roles.
- **Alert Integrations:** Adding outbound webhooks (Slack, Discord, PagerDuty, or email) on `Critical` incident creation is planned as a future enhancement.
