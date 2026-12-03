# Atelier Aurelia — Art Gallery Management System (AGMS)

A modern, responsive Art Gallery Management System built with **React (Vite)**, **Tailwind CSS**, and **Supabase** (`@supabase/supabase-js`). Designed with a museum-grade editorial interface, the application opens directly into the live gallery catalog without a login gate so visitors and curators can explore and demonstrate every feature immediately.

## Live Vercel Deployment URL

> **Live Demo:** `https://your-agms-app.vercel.app` *(Replace with your deployed Vercel URL)*

---

## Key Features

- **Online Artwork Gallery & Price Catalog**: Museum-style card grid displaying artwork imagery, title, artist name, category, INR (`₹`) price formatting, and `"Available"` / `"Sold"` status badges. Clicking any card opens a full detail modal with medium, dimensions, year, curatorial description, and artist email/phone contact links.
- **Multi-Criteria Search & Filtering**: Live search across artwork titles and artist names paired with category pills (`Oil Painting`, `Abstract`, `Sculpture`, `Digital Art`, `Watercolor`), INR price-tier dropdowns, and availability filters.
- **Exhibition Updates & Timed Entry Booking**: Dedicated Exhibitions view showcasing ongoing and upcoming gallery programs, venue details, dates, and live remaining seat counts. Visitors can book passes via an interactive modal that writes to Supabase, decrements available seats, and generates a printable confirmation receipt.
- **My Bookings Ledger**: Dedicated tab fetching all confirmed reservations from Supabase with search/filter by booking reference, visitor name, email, or exhibition.
- **Curator Admin Mode (No-Login Live CRUD Toggle)**: One-click **Visitor View / Curator Admin** switch in the navbar enabling real-time artwork creation, status toggling (`Available` ↔ `Sold`), artwork deletion, and publishing new exhibitions directly to Supabase.
- **Graceful Env Guard**: Safely checks `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` on startup and displays a non-blocking top reminder banner if credentials are missing rather than crashing.

---

## Tech Stack

- **Frontend:** React 18, Vite 6, Tailwind CSS 3, Lucide React
- **Backend / Database:** Supabase (`@supabase/supabase-js`)
- **Hosting:** Vercel (with `vercel.json` SPA rewrite configuration)

---

## Supabase Setup Instructions

1. Create a new project at [supabase.com](https://supabase.com).
2. Open the **SQL Editor** in your Supabase dashboard.
3. Copy and execute the entire contents of [`supabase_setup.sql`](./supabase_setup.sql). This will:
   - Create the `artworks`, `exhibitions`, and `bookings` tables.
   - Disable Row Level Security (`RLS`) on all three tables for instant unauthenticated demo queries.
   - Seed 8 curated artworks and 3 ongoing/upcoming exhibitions.
4. Go to **Project Settings → API** and copy:
   - **Project URL** (`VITE_SUPABASE_URL`)
   - **anon / public key** (`VITE_SUPABASE_ANON_KEY`)

---

## Local Setup Steps

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Configure environment variables:**
   Copy `.env.example` to `.env` in the project root and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-anon-key
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   ```

4. **Build for production:**
   ```bash
   npm run build
   npm run preview
   ```

---

## Deploying to Vercel

1. Push this repository to GitHub/GitLab/Bitbucket.
2. Import the project in Vercel (Framework Preset: **Vite**).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Project Settings → Environment Variables**.
4. Deploy — [`vercel.json`](./vercel.json) handles SPA route rewrites (`/(.*) -> /index.html`) so refreshing routes like `/exhibitions` or `/my-bookings` never returns a 404.
