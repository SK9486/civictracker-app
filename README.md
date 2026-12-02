# CivicTrack — Public Complaint & Accountability Platform

> A full-stack web-based grievance management and government performance monitoring platform for Civitas City.

---

## 🚀 Project Overview & Vision
CivicTrack bridges the communication gap between citizens and government authorities by providing a transparent, permanent record of public complaints. It enforces the complete accountability loop:
**Submission → Department Confirmation → Official Investigation & Forwarding → Resolution → Citizen Verification & Rating → Public Performance Dashboards.**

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
   ```
2. **Initialize Database & Seed Data:**
   ```bash
   node server/src/config/init-db.js
   ```
3. **Start the Express Backend:**
   ```bash
   npm run server
   ```
4. **Open the Frontend Portal:**
   Open `client/index.html` in any web browser to interact with the portal.

---

## 📡 Core REST API Endpoints
- `POST /api/auth/register` — Citizen registration
- `POST /api/auth/login` — User login & JWT issuance
- `POST /api/complaints` — Submit public grievance
- `GET /api/complaints/mine` — Track citizen's complaints
- `PATCH /api/complaints/:id/status` — Official status update
- `POST /api/complaints/:id/forward` — Inter-departmental forwarding
- `POST /api/complaints/:id/review` — Citizen verification & 1-5 star rating
- `GET /api/performance/city` — City-level aggregate statistics
- `GET /api/performance/departments` — Department-level workloads & ratings
