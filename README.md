# Project Control Center

A personal deployment launcher and project hub to organize, monitor, and open all your deployed apps from one place.

---

## Stack

- **Frontend:** Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS
- **Backend:** Node.js, Express, TypeScript, Mongoose (MongoDB Atlas), Zod, JWT (`bcryptjs`)

---

## Features

- **Quick Launcher Dashboard** — Pin favorite projects, copy live URLs, open sites, repos, admin panels, or hosting dashboards in one click, and switch between Grid and Table views.
- **Search & Multi-Filter** — Filter projects by name, URL, status, platform, environment, technology, or tag.
- **Live Health Checks** — Server-side HTTP probes (`Active`, `Degraded`, `Down`) with response latency tracking and manual `Inactive` lock protection.
- **Project Metadata & Runbooks** — Categorized tech stack picker, tags, hosting region/monthly cost tracking, editable internal notes, and full activity audit logs.
- **Isolated Personal Accounts** — Create an account or sign in anytime; every user's projects and activity logs remain strictly private to their account, with Zod validation and HTTP/HTTPS URL sanitization.

---

## Project Structure

```text
├── backend/     # Express REST API, Mongoose models, JWT auth, health probes
├── frontend/    # Next.js App Router UI
└── package.json # Root scripts to build, run, and seed concurrently
```

---

## Local Setup

### 1. Install dependencies
```bash
npm install
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment variables

**`backend/.env`** (see `backend/.env.example`):
```env
PORT=5000
NODE_ENV=development
MONGODB_URI="mongodb+srv://<username>:<password>@<cluster>.mongodb.net/project_control_center?retryWrites=true&w=majority"
JWT_SECRET="replace-with-a-random-32-char-secret"
FRONTEND_URL="http://localhost:3000"
```

**`frontend/.env.local`** (see `frontend/.env.local.example`):
```env
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

### 3. Run the app
```bash
npm run dev
```

- **Frontend:** `http://localhost:3000`
- **Backend API:** `http://localhost:5000` (`GET /api/health`)

*(Optional)* Reset database collections and sync schema indexes (keeps database completely empty):
```bash
npm run seed
```

On first visit to `/login`, create your personal owner account. Registration locks automatically afterward.

---

## Deployment

- **Backend (Render / Railway):** Root directory `backend`, build `npm install && npm run build`, start `npm start`. Set `MONGODB_URI`, `JWT_SECRET`, and `FRONTEND_URL`.
- **Frontend (Vercel):** Root directory `frontend`. Set `NEXT_PUBLIC_API_URL` to your deployed backend URL (e.g. `https://your-api.onrender.com/api`).
