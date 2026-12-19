# Bankora AI — Deployment & Production Operations Guide

> **Tagline:** Prepare Smart. Practice Better. Achieve More.  
> **Platform Target:** Full-Stack Node.js (TypeScript) + React 19 + Vite + Tailwind CSS v4.

---

## 1. Architecture Overview

- **Frontend:** React 19 SPA with Vite bundler, Lucide icons, Tailwind CSS v4.
- **Backend:** Express full-stack server (`server.ts`) hosting REST APIs and serving Vite static assets.
- **AI Engine:** Google Gemini (`@google/genai` TypeScript SDK) utilizing `gemini-3.8-flash`. API keys are strictly retained on the server.
- **Data Persistence:** Persistent JSON document store in `data/admin_store/` (`questions.json`, `users.json`, `reviews.json`, `exams.json`, `current_affairs.json`, `audit_logs.json`) and browser-level client storage for student attempt logs (`bankora_*`).
- **Security:** Server-enforced Role-Based Access Control (RBAC) via middleware (`requireAdminRole`), PBKDF2 password hashing with Web Crypto API, and per-student data isolation.

---

## 2. Environment Variables Configuration

Copy `.env.example` to `.env`:

```bash
# Server & AI Studio Runtime Variables
PORT=3000
HOST=0.0.0.0
NODE_ENV=production

# Gemini AI API Key (Server-Side Only - Never exposed to client)
GEMINI_API_KEY="YOUR_GEMINI_API_KEY"

# Hosted Application URL
APP_URL="https://your-domain.com"
```

> **Security Note:** In Google AI Studio Build and Cloud Run, `GEMINI_API_KEY` and `APP_URL` are automatically injected into the process environment from project secrets.

---

## 3. Production Build & Run Procedure

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Build Client Bundle
```bash
npm run build
```
This minifies and bundles all React components, icons, and stylesheets into the `/dist` directory.

### Step 3: Run Full-Stack Production Server
```bash
npm start
```
(Executes `tsx server.ts` or `NODE_ENV=production tsx server.ts`). The Express server serves static assets from `/dist` and routes `/api/*` requests.

---

## 4. Administrative Accounts & Access Controls

The initial authorized root administrator accounts are:
- `jpranjali1904@gmail.com`
- `admin@bankora.ai`

### Privileges:
- Access to `/admin` management console.
- Full CRUD access to `/api/admin/questions`, review queue dispute resolutions, user promotions/demotions, and CSV/JSON bulk imports and exports.
- All non-admin user requests to `/api/admin/*` are rejected with `HTTP 403 Forbidden`.

---

## 5. Verification & Health Check Endpoints

- **System Health & AI Integration:** `GET /api/ai-assistant/status`
- **Active Question Bank Feed:** `GET /api/questions/active`
- **Admin Auth Validation:** `GET /api/admin/auth-check`
- **Admin Database Pulse:** `GET /api/admin/overview` (Requires `x-admin-email` header)

---

## 6. Zero Fabricated Data Governance

All statistics on the Admin Dashboard and Student Performance Analytics originate from actual database records and completed student drills:
- If a student has completed 0 drills, analytics display zero or an empty diagnostic prompt.
- Question bank figures reflect exact items loaded in `data/admin_store/questions.json`.
- Previous-year papers are explicitly designated as verified memory-based reconstructions with direct links to official exam conducting authorities (IBPS and SBI).
