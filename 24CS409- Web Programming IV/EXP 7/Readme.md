# Experiment 7: Real-Time Web Application using WebSockets (Socket.IO)

## Title
Real-Time Web Application using WebSockets (Socket.IO) — Live TravelMate Notifications & Sync

## Aim
To integrate **Socket.IO** into the **TravelMate** MERN application for real-time bidirectional communication, live connection status (`Live`/`Offline`), a notification bell with unread counter, broadcast announcements (`travel:announce`), and automatic destination/budget/video updates.

## Source Code Structure (`Source Code/`)
### Backend (`Source Code/backend/`)
- `server.js` — HTTP server (`http.createServer`), Socket.IO `Server` instance, `connection` welcome event (`travel:notification`), and `travel:announce` broadcast listener
- `routes/destinationRoutes.js` — Emits `destination:updated` and `travel:notification` on destination creation and deletion
- `routes/budgetRoutes.js` — Emits `travel:notification` when a new budget plan is saved
- `routes/videoRoutes.js` — Emits `travel:notification` when a new travel video is published
- `package.json` & `.env.example`

### Frontend (`Source Code/frontend/`)
- `src/App.jsx` — `SocketContext` & `useLive()`, `socket.io-client` connection, `Live`/`Offline` status pill, notification bell dropdown with broadcast form, bottom-right live toast popup, and `refreshKey` auto-refresh on `destination:updated`
- `src/App.css`, `package.json`

## Setup & Execution
1. Start the backend (`npm install && npm run dev` in `Source Code/backend/`).
2. Start the frontend (`npm install && npm run dev` in `Source Code/frontend/`).
3. Sign in at `http://localhost:5173`, observe the `Live` badge in the topbar, click the Bell icon to broadcast an alert, or add a destination/budget to trigger real-time notifications.

## Output
Place actual Socket.IO live notification screenshots in the `Output/` folder.
