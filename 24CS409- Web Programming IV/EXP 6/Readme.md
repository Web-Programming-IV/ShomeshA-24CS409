# Experiment 6: Connecting Frontend with Backend (Full-Stack Application)

## Title
Connecting Frontend with Backend (Full-Stack Application) — TravelMate MERN Integration

## Aim
To connect the **TravelMate** React + Vite frontend with the Node.js/Express + MongoDB Atlas backend using **Axios**, implementing JWT authentication, dynamic dashboard data rendering, trip budget plan submission (`POST /api/budgets`), and loading/error/success feedback.

## Source Code Structure (`Source Code/`)
### Backend (`Source Code/backend/`)
- `server.js` — Express server bootstrap, CORS (`http://localhost:5173`), JSON middleware, and API mounts (`/api/users`, `/api/destinations`, `/api/budgets`, `/api/videos`)
- `config/db.js` — MongoDB Atlas connection manager
- `models/` — `User.js`, `Destination.js`, `Budget.js`, `Video.js`
- `routes/` — `userRoutes.js`, `destinationRoutes.js`, `budgetRoutes.js`, `videoRoutes.js`
- `package.json` & `.env.example`

### Frontend (`Source Code/frontend/`)
- `src/App.jsx` — Axios REST calls (`AuthPage` login/register, `useData` hook, `Dashboard`, `Destinations`, `DestinationDetails`, `BudgetPlans` with `+ Add budget plan` form, `TravelVideos`, `Profile`)
- `src/App.css`, `src/index.css`, `src/main.jsx`, `index.html`, `vite.config.js`, `package.json`

## Setup & Execution
### 1. Backend
```bash
cd "Source Code/backend"
npm install
cp .env.example .env
# Add MONGO_URI and JWT_SECRET in .env
npm run dev
```

### 2. Frontend
```bash
cd "Source Code/frontend"
npm install
npm run dev
```
Open `http://localhost:5173`.

## Output
Place actual full-stack execution screenshots in the `Output/` folder.
