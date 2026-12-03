# CivicTrack — Public Complaint & Accountability Platform (v1.0.0 Baseline)

> A full-stack web-based grievance management and government performance monitoring platform for Civitas City.

---

## 📌 Version 1.0.0 Baseline Release
This repository represents **CivicTrack v1.0.0 (Stable Baseline)**, delivering the complete PERN stack core:
- PostgreSQL relational schema & seed data (12 core tables)
- JWT authentication & bcrypt password hashing
- RBAC middleware (`authenticateToken`, `authorizeRole`)
- Complaint submission, official workflows, forwarding, and audit activity logging
- Citizen verification & 1–5 star review lifecycle
- SQL-based performance aggregation APIs (`/api/performance/city`, `/api/performance/departments`)
- Responsive frontend portal

---

## 🗺️ Version 2.0 Roadmap (In Progress)
Per the `CivicTrack_V2_Project_Plan.pdf`, V2 focuses on:
1. **Frontend Architecture & Shell (V2.1):** Modularizing the React SPA with React Router and Auth Context.
2. **Complete Citizen Portal (V2.2):** Advanced filtering, search, complaint timelines, and profile management.
3. **Official Operations Workspaces (V2.3):** Role-specific queues for Ward Representatives and Department Officers.
4. **Performance Dashboards (V2.4):** Interactive charts and aggregate metrics views.
5. **Security, Testing & Deployment (V2.5–V2.7):** Automated tests and hardened error handling.

---

## 🛠️ Tech Stack
- **Frontend:** React + Vite + Tailwind CSS + Ant Design + Lucide React
- **Backend:** Node.js + Express (Modular Monolith architecture)
- **Database:** PostgreSQL (raw SQL queries via `node-postgres`, zero ORMs)
- **Security & Auth:** JSON Web Tokens (JWT), bcrypt password hashing, Zod input validation, parameterized queries, and Role-Based Access Control (RBAC).

---

## 🏛️ City Structure & 8 User Roles
- **Geographical Hierarchy:** City (Civitas City) → Zones → Wards → Localities.
- **8 Roles:** Citizen, Ward Representative, Department Officer, Department Head, Field Officer, Municipal Commissioner, District Collector, System Administrator.

---

## 🔑 Demo Accounts

The seed loads **15 citizens, 18 officials, 12 wards, 25 localities, 8 departments and 44 complaints** with a realistic activity trail.

All seeded accounts use the password **`password123`** unless noted below.

| Role | Email | Password |
| --- | --- | --- |
| Citizen | `aarav.sharma@example.com` | `password123` |
| Ward Representative | `ward.rep.north@civictrack.com` | `password123` |
| Department Officer | `dept.officer.water@civictrack.com` | `password123` |
| Department Head | `dept.head.water@civictrack.com` | `password123` |
| Field Officer | `field.officer.parks@civictrack.com` | `password123` |
| Municipal Commissioner | `commissioner@civictrack.com` | `password123` |
| District Collector | `collector@civictrack.com` | `password123` |
| System Administrator | `admin@civictrack.com` | `password123` |
| Department Officer (legacy) | `sk@gmail.com` | `12345678` |

> The public grievance board is available from the sign-in screen without an account.

---

## 📂 Repository Structure
```text
civictrack/
├── client/              # React frontend (Standalone UI & API service)
├── server/              # Express backend (Modular monolith)
│   ├── src/
│   │   ├── config/      # DB connection pool & init scripts
│   │   ├── middleware/  # JWT auth & RBAC authorization
│   │   └── modules/     # Domain modules (auth, complaints, performance)
│   └── server.js        # Entry point
├── database/            # PostgreSQL schema.sql & seed.sql
└── CivicTrack_Project_Development_Plan.pdf
```

---

## ⚙️ Getting Started & Setup

1. **Clone the repository & configure environment variables:**
   ```bash
   cp .env.example server/.env
   cp client/.env.example client/.env
   ```
   `client/.env` centralises the backend URL used by the frontend:
   ```bash
   VITE_API_URL=http://localhost:5000/api
   ```
2. **Install dependencies:**
   ```bash
   npm run install:all
   ```
3. **Initialize Database & Seed Data:**
   ```bash
   node server/src/config/init-db.js
   ```
   To **wipe and reload** the realistic demo dataset at any time:
   ```bash
   cd server && npm run db:reset
   ```
4. **Start the Express Backend:**
   ```bash
   npm run server
   ```
5. **Start the Frontend (Vite) and open the portal:**
   ```bash
   npm run client
   ```
   Then open `http://localhost:3000` in your browser.

---

## 📡 Core REST API Endpoints
- `POST /api/auth/register` — Citizen registration
- `POST /api/auth/login` — User login & JWT issuance
- `GET /api/auth/me` — Signed-in user profile & activity stats
- `PATCH /api/auth/me` — Update username / email
- `GET /api/complaints/public` — Public grievance board (no auth, public complaints only)
- `GET /api/complaints/public/:id` — Public-safe complaint details (no auth)
- `POST /api/complaints` — Submit public grievance
- `GET /api/complaints/mine` — Track citizen's complaints
- `PATCH /api/complaints/:id/status` — Official status update
- `POST /api/complaints/:id/forward` — Inter-departmental forwarding
- `POST /api/complaints/:id/review` — Citizen verification & 1-5 star rating
- `GET /api/performance/city` — City-level aggregate statistics
- `GET /api/performance/departments` — Department-level workloads & ratings
