# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some Oxlint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.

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
