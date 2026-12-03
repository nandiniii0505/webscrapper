# MERN Web Scraper

A full-stack **MERN** (MongoDB, Express, React, Node.js) web scraping application that lets authenticated users fetch public web pages, extract structured HTML content, inspect results across organized tabs, and manage a persistent archive of scraped records.

**Live App**: https://webscrapper-bhdn.onrender.com/

---

## Table of Contents

- [Overview & Features](#overview--features)
- [Tech Stack](#tech-stack)
- [Project Structure](#project-structure)
- [How Scraping Works](#how-scraping-works)
- [Database Design](#database-design)
- [Backend API Reference](#backend-api-reference)
- [Frontend Architecture](#frontend-architecture)
- [Local Setup & Running](#local-setup--running)
- [Deployment (Render Web Service)](#deployment-render-web-service)
- [Available Scripts](#available-scripts)
- [Security & Git Notes](#security--git-notes)

---

## Overview & Features

- **User Authentication**: Registration and login backed by `bcryptjs` password hashing (12 salt rounds) and stateless JWT (`jsonwebtoken`, 1-hour expiry) bearer tokens.
- **URL Scraping Engine**: Fetches target HTML documents server-side with `axios` (10-second timeout, 5 MB response limit) and parses DOM elements with `cheerio`.
- **Relative URL Resolution**: Resolves relative `img[src]` and `a[href]` paths against the target page's base URL.
- **Per-User Persistence**: Every scrape is stored in MongoDB Atlas (`webscraper` database, `scraped_data` collection) and scoped to the authenticated user.
- **Structured Inspector UI**: Inspect scraped results across six tabs (`Summary`, `Headings`, `Paragraphs`, `Images`, `Links`, and `Raw JSON`), filter extracted links, copy JSON to clipboard, or delete records.
- **Archive & Search**: Browse past scrapes sorted newest-first, filter saved records by page title or URL, view permalink detail pages, and delete entries with confirmation.

---

## Tech Stack

### Backend
- **Runtime & Framework**: Node.js, Express 5 (`express`)
- **Database & ODM**: MongoDB Atlas, Mongoose 9 (`mongoose`)
- **HTTP & HTML Parsing**: `axios`, `cheerio`
- **Authentication & Security**: `bcryptjs`, `jsonwebtoken`, `cors`, `dotenv`
- **Dev Tooling**: `nodemon`

### Frontend
- **UI & Routing**: React 19 (`react`, `react-dom`), React Router 7 (`react-router-dom`)
- **Build & Styling**: Vite 8 (`vite`), Tailwind CSS 4 (`tailwindcss`, `@tailwindcss/vite`)
- **HTTP Client**: `axios`
- **Linting**: `oxlint`

---

## Project Structure

```text
.
├── README.md
├── package.json                    # Root build & start scripts for single-service Render deployment
├── backend/
│   ├── .env                        # Local environment variables (gitignored)
│   ├── .gitignore                  # Excludes node_modules/, .env, logs
│   ├── index.js                    # Express app entry point, dotenv setup, middleware & routes
│   ├── package.json                # Backend dependencies and start/dev scripts
│   ├── config/
│   │   └── db.js                   # Mongoose connection to MongoDB (`webscraper` database)
│   ├── controllers/
│   │   ├── authController.js       # registerUser and loginUser handlers + JWT generation
│   │   └── scraperController.js    # CRUD handlers for scraping and saved records
│   ├── middleware/
│   │   └── authMiddleware.js       # Bearer JWT verification middleware
│   ├── models/
│   │   ├── User.js                 # User schema (name, email, hashed password)
│   │   └── ScrapedData.js          # ScrapedData schema mapped to `scraped_data` collection
│   ├── routes/
│   │   ├── authRoutes.js           # /api/auth routes
│   │   └── scraperRoutes.js        # Protected /api/scraper routes
│   └── services/
│       └── scraperService.js       # Axios fetch + Cheerio HTML extraction logic
└── frontend/
    ├── .env.example                # Example frontend env template (VITE_API_URL)
    ├── .env.local                  # Local frontend env override (gitignored)
    ├── .gitignore                  # Excludes node_modules, dist, *.local
    ├── .oxlintrc.json              # Oxlint configuration
    ├── index.html                  # HTML entry document
    ├── package.json                # Frontend dependencies and dev/build/lint scripts
    ├── vite.config.js              # Vite + React + Tailwind plugin configuration
    ├── public/
    │   └── favicon.svg             # Application favicon
    └── src/
        ├── App.jsx                 # Root providers and React Router route definitions
        ├── main.jsx                # React DOM mount
        ├── index.css               # Global styles & CSS theme variables
        ├── components/
        │   ├── AuthForm.jsx        # Reusable login/registration form UI
        │   ├── Layout.jsx          # Page shell wrapping Navbar and route Outlet
        │   ├── Navbar.jsx          # Top navigation bar and auth actions
        │   ├── ProtectedRoute.jsx  # Route guard redirecting unauthenticated users
        │   └── ScrapedInspector.jsx# Multi-tab scraped data viewer + JSON copy + delete
        ├── context/
        │   ├── AuthContext.jsx     # Auth state, login/register/logout, session sync
        │   ├── ThemeContext.jsx    # Application theme provider
        │   ├── useAuth.js          # Auth context hook
        │   └── useTheme.js         # Theme context hook
        ├── pages/
        │   ├── HomePage.jsx        # Overview, extraction schema table, workflow guide
        │   ├── LoginPage.jsx       # User sign-in page
        │   ├── RegisterPage.jsx    # User registration page
        │   ├── ScraperPage.jsx     # URL input, validation, live scrape trigger & inspector
        │   ├── HistoryPage.jsx     # Searchable list of saved scrapes with delete actions
        │   ├── HistoryDetailPage.jsx # Permalink view for a single saved scrape
        │   └── NotFoundPage.jsx    # 404 fallback page
        └── services/
            ├── api.js              # Axios instance, Bearer token interceptor, 401 handler
            ├── authService.js      # /auth/login and /auth/register API calls
            └── scraperService.js   # /scraper/* API calls
```

---

## How Scraping Works

The scraping pipeline is implemented in `backend/services/scraperService.js`:

1. **Fetch**: Sends an HTTP `GET` request to the submitted URL with a `WebScraper/1.0` `User-Agent`, a `10000 ms` timeout, and a `5 MB` max content/body size limit.
2. **Parse**: Loads the HTML response into `cheerio`.
3. **Extract & Cap**:

| Field | Selector / Source | Extraction Rule / Cap |
| --- | --- | --- |
| `title` | `<title>` | First trimmed match, fallback `'No title found'` |
| `description` | `meta[name="description"]` | `content` attribute, fallback `'No description found'` |
| `headings` | `h1, h2, h3` | Non-empty trimmed text, up to **100** items |
| `paragraphs` | `p` | Non-empty trimmed text, up to **100** items |
| `images` | `img[src]` | Resolved via `new URL(src, url).href`, up to **50** items |
| `links` | `a[href]` | Resolved via `new URL(href, url).href`, up to **100** items |

---

## Database Design

Configured in `backend/config/db.js` to connect to MongoDB Atlas using `process.env.MONGO_URI` with `{ dbName: 'webscraper' }`.

### 1. `User` (`backend/models/User.js`)
- `name` (`String`, required)
- `email` (`String`, required, unique)
- `password` (`String`, required, stored as bcrypt hash)

### 2. `ScrapedData` (`backend/models/ScrapedData.js` → collection `scraped_data`)
- `userId` (`ObjectId`, ref `'User'`, required)
- `url` (`String`, required, trimmed)
- `title` (`String`, trimmed, default `'No title found'`)
- `description` (`String`, default `'No description found'`)
- `headings` (`[String]`)
- `paragraphs` (`[String]`)
- `images` (`[String]`)
- `links` (`[String]`)
- `scrapedAt` (`Date`, default `Date.now`)
- `createdAt` / `updatedAt` (`timestamps: true`)

---

## Backend API Reference

Base URL (local default): `http://localhost:5050` (configured via `PORT` in `backend/.env`).

### Health Check
- `GET /api/health` → Returns `200 OK` with `{"status":"ok"}`.
- `GET /` → Serves `frontend/dist/index.html` when built (or `"Working"` if no frontend build exists).

### Authentication (`/api/auth`)

| Method | Endpoint | Auth | Request Body | Response |
| --- | --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | `{ name, email, password }` | `201` `{ token, user }` or `400` if user exists |
| `POST` | `/api/auth/login` | Public | `{ email, password }` | `200` `{ token, user }` or `401` invalid credentials |

### Scraper & Archive (`/api/scraper`)
All scraper endpoints require the header `Authorization: Bearer <token>` (verified by `backend/middleware/authMiddleware.js`). Missing or invalid tokens return `401`.

| Method | Endpoint | Request Body / Params | Description |
| --- | --- | --- | --- |
| `POST` | `/api/scraper/scrape` | Body: `{ url }` | Scrapes the URL, saves to `scraped_data`, returns `201` `{ success, message, data }` |
| `GET` | `/api/scraper/scraped-data` | — | Lists all records for `req.user.id` sorted by `createdAt` desc (`200` `{ success, count, data }`) |
| `GET` | `/api/scraper/scraped-data/:id` | Param: `id` | Fetches one record owned by `req.user.id` (`200` `{ success, data }` or `404`) |
| `DELETE` | `/api/scraper/scraped-data/:id` | Param: `id` | Deletes one record owned by `req.user.id` (`200` `{ success, message }` or `404`) |

---

## Frontend Architecture

- **Routing (`frontend/src/App.jsx`)**:
  - Public routes: `/`, `/login`, `/register`
  - Protected routes (wrapped in `ProtectedRoute`): `/scrape`, `/history`, `/history/:id`
  - Fallback: `*` → `NotFoundPage`
- **API Client (`frontend/src/services/api.js`)**:
  - Reads `import.meta.env.VITE_API_URL?.trim() || '/api'` so production requests use same-origin `/api` paths, while `frontend/vite.config.js` proxies `/api` to `http://localhost:5050` during local `vite dev`.
  - Automatically attaches `Authorization: Bearer <token>` from `localStorage` (`webscraper_token`).
  - Clears session via `unauthorizedHandler` when the backend responds with `401`.
- **Inspector (`frontend/src/components/ScrapedInspector.jsx`)**:
  - Displays title, external link, timestamp, and tabbed views for `Summary`, `Headings`, `Paragraphs`, `Images`, `Links` (with search filter), and `Raw JSON` (with copy-to-clipboard).

---

## Local Setup & Running

### Prerequisites
- **Node.js** (v18+ recommended) and **npm**
- A **MongoDB Atlas** cluster (or local MongoDB instance)

### 1. Clone the Repository
```bash
git clone https://github.com/nandiniii0505/webscrapper.git
cd webscrapper
```

### 2. Configure Backend Environment
Create `backend/.env`:
```env
PORT=5050
MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/?retryWrites=true&w=majority
JWT_SECRET=<your-strong-jwt-secret>
```
> **Note for macOS users**: Port `5000` is used by macOS AirPlay Receiver (`AirTunes`) by default, which intercepts `http://localhost:5000` requests with `403 Forbidden`. Using `PORT=5050` avoids this conflict.

Install dependencies and start the backend:
```bash
cd backend
npm install
npm start
```
On success, you will see:
```text
MongoDB connected (database: webscraper)
Server is started on port 5050
```

### 3. Start Frontend Dev Server (Optional for Local Hot Reload)
Vite's dev server proxies `/api` requests to `http://localhost:5050` automatically via `frontend/vite.config.js`:
```bash
cd ../frontend
npm install
npm run dev
```
Open **http://localhost:5173/** in your browser.

Or build and serve both frontend and backend together from the repository root:
```bash
npm run build
npm start
```

---

## Deployment (Render Web Service)

The application is deployed as a single **Render Web Service** (Express serves both `/api/*` and the production React build from `frontend/dist/`):

- **Live URL**: https://webscrapper-bhdn.onrender.com/
- **Root Directory**: *(repository root)*
- **Build Command**: `npm run build`
- **Start Command**: `npm start`
- **Required Environment Variables**:
  - `MONGO_URI` — MongoDB Atlas connection string
  - `JWT_SECRET` — Production JWT signing secret

*(Note: Render injects `PORT` automatically, and `backend/index.js` binds to `process.env.PORT` on host `0.0.0.0`.)*

---

## Available Scripts

### Root (`package.json`)
- `npm run build` — Installs backend & frontend dependencies (`--include=dev`) and builds `frontend/dist/`
- `npm start` — Starts the backend server (`npm --prefix backend start`), which also serves `frontend/dist/`

### Backend (`backend/package.json`)
- `npm start` — Run the Express server with Node (`node index.js`)
- `npm run dev` — Run the Express server with auto-reload (`nodemon index.js`)

### Frontend (`frontend/package.json`)
- `npm run dev` — Start the Vite development server
- `npm run build` — Build production static assets into `frontend/dist/`
- `npm run lint` — Lint `frontend/src/` using `oxlint`
- `npm run preview` — Preview the production `dist/` build locally

---

## Security & Git Notes

- `backend/.env`, `frontend/.env.local`, `node_modules/`, and `frontend/dist/` are excluded via `.gitignore` and should never be committed.
- `backend/index.js` explicitly resolves `.env` relative to `backend/` (`path.resolve(__dirname, '.env')`) so environment loading works regardless of the directory from which Node is invoked.
- All user-owned scraped records are queried and deleted using both `_id` and `userId: req.user.id` so users can only access their own archive.
