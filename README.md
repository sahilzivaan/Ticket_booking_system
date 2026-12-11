# PulseStage — Event Ticket Booking System

PulseStage is a full-stack event discovery, seat reservation, and admin management platform built with **React**, **Vite**, **Tailwind CSS**, **Express**, and **MongoDB**.

## Key Features
- **Event Discovery & Backend Filtering**: Browse curated upcoming events with real-time backend search (`/api/events/search`) by keyword, venue, category, date range, and max ticket price, plus a collapsible mobile filter drawer.
- **Instant Digital Passes & Ticket Wallet**: Book tickets, view digital passes, and cancel reservations with automatic seat restoration (`/my-bookings`).
- **Admin Console**: Manage events (create, edit, delete, add seats) and monitor all customer bookings (`/admin/events?tab=bookings`) with search, status filtering, and pagination.
- **Responsive Mobile-First UI**: Smooth right-to-left animated mobile navigation sidebar, 2×2 Bento stat grids, and touch-friendly controls.

## Test & Verification Report

| Check | Command | Result | Details |
| :--- | :--- | :--- | :--- |
| **Production Build** | `npm run build` | ✅ Passed | `vite build` transformed 2,238 modules cleanly with 0 errors. |
| **Linter** | `npm run lint` | ✅ Passed | `oxlint` checked 41 files (0 errors, 8 non-blocking warnings). |
| **Database Seed** | `npm run db:seed` | ✅ Passed | Seeded 4 users, 9 events, and 5 bookings into MongoDB. |

## My AI Usage

### AI Tools Used
- **Antigravity** (powered by **Gemini**): Used as the primary AI coding assistant throughout the entire development of this project.

### How AI Was Used
This entire project—**PulseStage** (Event Ticket Booking System)—was built through Antigravity, including:
- **Frontend & UI/UX**: Designing and implementing React pages (`EventsPage`, `MyBookingsPage`, `AdminEventsPage`, `LoginPage`, `RegisterPage`), responsive mobile layouts (2×2 Bento stat grids, collapsible mobile filter toggle, right-to-left animated mobile sidebar), and reusable components (`Navbar`, `EventCard`, `BookingModal`, `SearchableSelect`, `DataTable`).
- **Backend & Database**: Building the Express REST API (`/api/auth`, `/api/events`, `/api/bookings`), MongoDB/Mongoose schemas (`User`, `Event`, `Booking`, `RevokedToken`), authentication middleware, and the database seeding script (`database/seed.js`).
- **Debugging & Verification**: Troubleshooting admin booking visibility, fixing stale React closures and sticky/fixed sidebar positioning, and verifying production builds (`npm run build`).

### Reflection on Workflow Impact
Using Antigravity significantly accelerated development from initial setup to a full-stack, responsive application. It allowed rapid iteration on UI/UX feedback, immediate root-cause debugging across frontend and backend layers, and consistent code quality checks—while I reviewed, tested, and guided every feature and layout decision.

## Getting Started & Demo Credentials

### Prerequisites
- **Node.js** (v18+ recommended)
- **MongoDB** running locally (or a MongoDB connection string)

### Setup Instructions
1. **Clone or extract** the project and open a terminal in the project root.
2. **Install dependencies**:
   ```bash
   npm install
   ```
3. **Configure environment variables**:
   Create a `.env` file in the project root (or copy `.env.example`) with:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/pulsestage
   ```
4. **Seed the database** (creates default users, events, and bookings):
   ```bash
   npm run db:seed
   ```
   *(To reset and re-seed fresh data, run `npm run db:seed -- --reset`.)*
5. **Start the development server**:
   ```bash
   npm run dev
   ```

### Seeded Account Credentials
| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@pulsestage.io` | `demo1234` |
| **Demo User** | `alex@pulsestage.io` | `demo1234` |
