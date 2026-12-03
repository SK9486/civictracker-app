# CivicTrack — Public Complaint & Accountability Platform

> A full-stack civic grievance management and government accountability platform for Civitas City.

**Version:** 2.0  
**Stack:** PostgreSQL · Express · React · Node.js  
**Deployment:** Docker Compose · NGINX · PostgreSQL

---

## Overview

CivicTrack lets citizens report public issues, track their resolution, and hold municipal departments accountable. Officials get a structured workbench for triaging and resolving grievances, while the System Administrator gets a dedicated control center for managing complaints, users, and performance across the city.

The platform includes:

- **Public grievance board** — browse public complaints without an account.
- **Citizen portal** — register, submit grievances, track progress, verify resolutions, rate service, and manage a profile.
- **Official workspace** — role-aware queues, status updates, inter-department forwarding, and performance dashboards.
- **System Administrator workspace** — a separate admin layout with complete complaint editing, user management, password resets, and officer performance analytics.
- **Safe public data** — public endpoints expose complaint details but not citizen identity or internal workflow notes.
- **Docker deployment** — NGINX-served SPA, private Express API, and private PostgreSQL database.

---

## Feature Highlights

### Public
- Browse public complaints without logging in.
- Search and filter the public grievance board.
- View public-safe complaint details and live status.
- See city-wide performance metrics.

### Citizen
- Register and sign in securely.
- Report a grievance with category, ward, locality, and visibility.
- Track all personally submitted complaints.
- Verify a resolution and submit a 1–5 star rating.
- View and edit profile details.
- See personal complaint statistics.

### Official
- Review the grievance queue.
- Update complaint status with remarks.
- Forward complaints between departments.
- View performance dashboards and city metrics.

### System Administrator
- Dedicated admin layout with sidebar navigation.
- **Overview** — city KPIs, latest complaints, status and department breakdowns.
- **Complaints** — view every complaint, search/filter, and edit all fields.
- **Users** — view all accounts, edit username/email/role, and reset passwords.
- **Performance** — per-officer workload, resolution rate, ratings, and citizen participation metrics.

---

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 18, Vite 5, Tailwind CSS (CDN), custom SVG icons, Axios, React Context |
| Backend | Node.js, Express 4, PostgreSQL (`pg`), JWT, bcrypt, Zod, Helmet, CORS |
| Database | PostgreSQL 16, raw SQL, 13 relational tables |
| Deployment | Docker Compose, NGINX, PostgreSQL container |

> Tailwind CSS and the Inter font are loaded from CDNs. For offline or strict production environments, compile Tailwind locally and self-host the font.

---

## Architecture

```text
Browser
   │
   ▼
NGINX :80  ── serves the React build
   │
   └── /api/* ──► Express :5000 ──► PostgreSQL :5432
```

- The browser only talks to NGINX.
- NGINX proxies `/api/` to the Express container.
- PostgreSQL and the API are not exposed publicly.
- The frontend is built with `VITE_API_URL=/api`, so requests stay same-origin.

---

## Project Structure

```text
civictrack/
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── context/
│   │   ├── pages/
│   │   │   └── admin/
│   │   ├── services/
│   │   ├── App.jsx
│   │   ├── constants.js
│   │   └── main.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── package.json
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   └── modules/
│   │       ├── admin/
│   │       ├── auth/
│   │       ├── complaints/
│   │       └── performance/
│   ├── Dockerfile
│   ├── server.js
│   └── package.json
├── database/
│   ├── schema.sql
│   └── seed.sql
├── compose.yml
├── .env.example
└── package.json
```

---

## Roles & Access

| Role | Primary Access |
| --- | --- |
| Citizen | Report and track complaints, verify resolutions, rate service, manage profile |
| Ward Representative | Grievance queue, status updates, complaint forwarding |
| Department Officer | Grievance queue, status updates |
| Department Head | Grievance queue, status updates, complaint forwarding |
| Field Officer | Field oversight and performance visibility |
| Municipal Commissioner | City oversight and performance visibility |
| District Collector | District oversight and performance visibility |
| System Administrator | Dedicated admin workspace for complaints, users, and performance |

All role restrictions are enforced by the backend through JWT authentication and RBAC middleware.

> Complaint queue access is currently enabled for Citizens, Ward Representatives, Department Officers, Department Heads, and System Administrators. Field Officers, Municipal Commissioners, and District Collectors have oversight/performance access.

---

## Demo Data

The seed dataset contains:

| Entity | Count |
| --- | --- |
| Users | 33 |
| Citizens | 15 |
| Officials | 18 |
| Complaints | 44 |
| Public complaints | 40 |
| Wards | 12 |
| Localities | 25 |
| Departments | 8 |
| Categories | 8 |
| Complaint assignments | 48 |
| Citizen reviews | 17 |
| Activity records | 193 |

### Demo Accounts

> **Security warning:** These credentials are for local demonstration only. Change the administrator password and all official passwords before exposing the application publicly. Resetting the database recreates these accounts with the original demo passwords.

All seeded accounts use `password123` unless noted below.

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

---

## Quick Start — Docker (Recommended)

### Prerequisites

- Docker Engine
- Docker Compose v2

### 1. Create the root environment file

```bash
cp .env.example .env
```

Then edit `.env` and replace the example values:

```env
POSTGRES_USER=civictrack_user
POSTGRES_PASSWORD=replace_with_a_strong_database_password
POSTGRES_DB=civictrack
JWT_SECRET=replace_with_a_long_random_secret
APP_PORT=8080
```

Generate a JWT secret with:

```bash
openssl rand -hex 32
```

Use an alphanumeric database password, or URL-encode special characters.

### 2. Create the database volume

The Compose file uses an external volume named `civictrack_db_data`:

```bash
docker volume create civictrack_db_data
```

If the volume already exists, this command is safe to run again.

### 3. Build and start the stack

```bash
docker compose up -d --build
```

### 4. Check the services

```bash
docker compose ps
docker compose logs -f server
```

The stack should show:

- `db` — healthy
- `server` — healthy
- `client` — up

### 5. Verify the API

```bash
curl http://localhost:8080/api/health
```

Expected:

```json
{"status":"ok","message":"CivicTrack API is running"}
```

### 6. Open the application

| Area | URL |
| --- | --- |
| Web app | `http://localhost:8080` |
| API | `http://localhost:8080/api` |
| Health check | `http://localhost:8080/api/health` |
| Public complaints (no login) | `http://localhost:8080/api/complaints/public` |

Sign in with a demo account to explore the relevant workspace.

To browse complaints without an account, open the web app and choose **“Browse public grievances”** on the sign-in screen.

### Stop the stack

```bash
docker compose down
```

### Reset the Docker database

> **Destructive:** this deletes all current data and reloads the schema and demo seed.

```bash
docker compose down
docker volume rm civictrack_db_data
docker volume create civictrack_db_data
docker compose up -d
```

PostgreSQL runs `database/schema.sql` and `database/seed.sql` automatically when the volume is new.

### Back up the database

```bash
docker compose exec -T db pg_dump --clean --if-exists \
  -U civictrack_user -d civictrack > "civictrack-$(date +%F).sql"
```

Restore with the API stopped so no writes race the restore:

```bash
docker compose stop server client
cat civictrack-2026-01-01.sql | \
  docker compose exec -T db psql -U civictrack_user -d civictrack
docker compose start server client
```

---

## Local Development Setup

### Prerequisites

- Node.js 20+ (Node.js 22 LTS or newer recommended)
- npm
- PostgreSQL 16

### 1. Install dependencies

```bash
npm run install:all
```

### 2. Create the PostgreSQL database

```bash
sudo -u postgres psql
```

```sql
CREATE USER civictrack_user WITH PASSWORD 'civictrack123';
CREATE DATABASE civictrack OWNER civictrack_user;
\q
```

Adjust the username and password if needed.

### 3. Configure the backend

Create `server/.env`:

```env
DATABASE_URL=postgresql://civictrack_user:civictrack123@localhost:5432/civictrack
JWT_SECRET=replace_with_a_long_random_secret
PORT=5000
NODE_ENV=development
```

> The root `.env.example` is for Docker Compose. Do not copy it to `server/.env`; the backend needs `DATABASE_URL`, `JWT_SECRET`, `PORT`, and `NODE_ENV`.

### 4. Configure the frontend

Create `client/.env`:

```env
VITE_API_URL=http://localhost:5000/api
```

The API base URL is centralized in `client/src/services/api.js` and read from `VITE_API_URL`.

### 5. Initialize the database

Create the schema and load the demo seed:

```bash
node server/src/config/init-db.js
```

Or wipe and reload the dataset:

```bash
cd server
npm run db:reset
```

> `db:reset` is destructive. It drops the application tables, recreates the schema, and reloads the demo seed.

### 6. Start both applications

In one terminal:

```bash
npm run server
```

In another terminal:

```bash
npm run client
```

Open:

```
http://localhost:3000
```

Local API URLs:

```
http://localhost:5000/api
http://localhost:5000/api/health
http://localhost:5000/api/complaints/public
```

---

## Environment Variables

| File | Used By | Variables |
| --- | --- | --- |
| `.env` (root) | Docker Compose | `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`, `JWT_SECRET`, `APP_PORT` |
| `server/.env` | Local Express server | `DATABASE_URL`, `JWT_SECRET`, `PORT`, `NODE_ENV` |
| `client/.env` | Local Vite server | `VITE_API_URL` |
| `client/.env.production` | Production frontend build | `VITE_API_URL=/api` |

Keep `.env` files out of version control. Use a password manager or deployment secret store for production values.

---

## API Reference

### Public

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/health` | API health check |
| `GET` | `/api/complaints/public` | Public complaints, no authentication |
| `GET` | `/api/complaints/public/:id` | Public-safe complaint details |
| `GET` | `/api/performance/city` | City-level aggregate metrics |
| `GET` | `/api/performance/departments` | Department-level metrics |

Public complaint responses intentionally exclude citizen identity, email, and internal workflow notes.

### Authentication

| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a Citizen account |
| `POST` | `/api/auth/login` | Sign in and receive a JWT |
| `GET` | `/api/auth/me` | Current profile and complaint statistics |
| `PATCH` | `/api/auth/me` | Update username and email |

### Complaints

| Method | Endpoint | Access | Description |
| --- | --- | --- | --- |
| `POST` | `/api/complaints` | Citizen | Submit a grievance |
| `GET` | `/api/complaints/mine` | Citizen, Ward Representative, Department Officer, Department Head, System Administrator | List complaints |
| `GET` | `/api/complaints/:id` | Authenticated | Complaint details and activity timeline |
| `PATCH` | `/api/complaints/:id/status` | Official roles | Update status with remarks |
| `POST` | `/api/complaints/:id/forward` | Ward Representative / Department Head / Admin | Forward to another department |
| `POST` | `/api/complaints/:id/review` | Citizen | Verify resolution and rate service |

### System Administrator

All admin routes require a valid `System Administrator` token.

| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/complaints` | All complaints plus edit-form lookups |
| `PATCH` | `/api/admin/complaints/:id` | Edit any complaint field |
| `GET` | `/api/admin/users` | All users and available roles |
| `PATCH` | `/api/admin/users/:id` | Edit username, email, role, or reset password |
| `GET` | `/api/admin/performance` | Officer metrics, citizen participation, breakdowns |

Password hashes are never returned by the API. Administrators can set a new password instead.

---

## Complaint Status Workflow

```text
Submitted
   └── Under Review
          └── Assigned
                 └── In Progress
                        └── Resolved – Awaiting Citizen Verification
                               ├── Verified Resolved
                               └── Reopened
```

A complaint can also be **Rejected**. Citizens verify the resolution and submit a rating; officials can reopen or continue work from the official workbench.

---

## Public Grievance Board

The public board is available without an account:

- From the sign-in screen: **Browse public grievances**
- Direct API: `/api/complaints/public`

It shows only complaints marked `public` and uses a safe response shape:

```
id, title, description, status, visibility,
submission_timestamp, original_deadline,
ward_id, ward_name, locality_id, locality_name,
category_name, department_name
```

Citizen names, emails, and internal activity notes are not included in the public response.

---

## System Administrator Workspace

Sign in as a `System Administrator` to enter the dedicated admin layout. The standard citizen/official navigation is replaced entirely.

### Overview
- Total complaints, resolution rate, citizens onboard, average rating
- Latest complaints
- Status distribution and department workload

### Complaints
- View every complaint with citizen, category, department, ward, and locality
- Search by title, citizen, category, ward, or department
- Filter by status and visibility
- Edit title, description, citizen, category, department, status, visibility, ward, locality, and deadline
- Changes are recorded in the complaint activity timeline

### Users
- View all accounts with role and activity counts
- Search by username, email, or role
- Edit username, email, and role
- Reset passwords securely
- Password hashes are never displayed
- Administrators cannot remove their own System Administrator role

### Performance
- Per-officer assigned, resolved, pending, resolution percentage, rating, and average resolution time
- City resolution rate
- Citizen participation percentage
- Public/private split
- Status, category, and department breakdowns

---

## Available Scripts

### Root

| Command | Description |
| --- | --- |
| `npm run install:all` | Install root, server, and client dependencies |
| `npm run server` | Start the Express backend in development |
| `npm run client` | Start the Vite frontend in development |

### Server

| Command | Description |
| --- | --- |
| `npm start` | Start the Express server |
| `npm run dev` | Start with nodemon |
| `npm run db:reset` | Drop, recreate, and reseed the local database |

### Client

| Command | Description |
| --- | --- |
| `npm run dev` | Start the Vite development server |
| `npm run build` | Build the production frontend |
| `npm run preview` | Preview the production build |

---

## Smoke Tests

After deployment, verify:

```bash
# API health
curl http://localhost:8080/api/health

# Public complaints; should return a JSON array of public complaints
curl http://localhost:8080/api/complaints/public

# Frontend
curl -I http://localhost:8080/
```

Then open the web app and verify:

1. Public complaints load without signing in.
2. Citizen login works.
3. A citizen can submit a grievance.
4. An official can update its status.
5. The System Administrator can open the admin workspace.
6. Profile and performance pages load.

> There is no automated test suite in this repository; use the smoke tests above after each deployment.

---

## Before Public Deployment

Use this checklist before exposing CivicTrack to the internet:

- **Change every demo password**, especially `admin@civictrack.com`.
- **Use strong secrets** for `POSTGRES_PASSWORD` and `JWT_SECRET`; never commit `.env` files.
- **Restrict `.env` permissions** on the host (`chmod 600 .env`).
- **Enable HTTPS** with Caddy, NGINX + Certbot, or Cloudflare; do not send JWTs over plain HTTP.
- **Exclude `.env` and `node_modules` from Docker builds** with a root `.dockerignore`, then rebuild and confirm the server image does not contain `/app/.env`.
- **Verify public responses** never expose citizen identity or internal notes.
- **Enforce the review lifecycle**: a citizen review should be accepted only when the complaint is awaiting verification, with one review per complaint.
- **Resolve the current user role from the database** on authenticated requests so demoted administrators lose access immediately.
- **Add rate limiting** to login and registration endpoints.
- **Configure database backups, log rotation, and container resource limits.**
- **Upgrade Docker base images to Node.js 22/24 LTS** for new deployments.
- **Self-host Tailwind/fonts** if the deployment environment has restricted internet access.

---

## Troubleshooting

| Symptom | Likely Cause | Fix |
| --- | --- | --- |
| `external volume not found` on first Docker start | `civictrack_db_data` does not exist | `docker volume create civictrack_db_data` |
| API returns 500 / DB connection error | Wrong DB credentials or DB not ready | Check `docker compose logs db` and the root `.env` |
| Frontend cannot reach the API | Wrong `VITE_API_URL` or stale build | Set `/api` for Docker and rebuild the client |
| Port 8080 already in use | Another service is using the port | Change `APP_PORT` in `.env` and restart |
| Public board is empty | No complaints marked `public` | Check the database or seed data |
| Styles are missing | Tailwind CDN blocked | Allow the CDN or compile Tailwind locally |
| Local database needs a reset | Seed/schema changed | `cd server && npm run db:reset` |
| Docker database needs a reset | Volume holds old data | Remove and recreate `civictrack_db_data` |

---

## License

This project is intended for academic, demonstration, and civic-technology learning purposes. Add an explicit license before distributing it publicly.
