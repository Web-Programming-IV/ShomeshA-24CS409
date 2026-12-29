# Experiment 7: Real-Time Web Application using WebSockets (Socket.IO)

## 1. AIM
To implement real-time bidirectional WebSocket communication in **TravelMate** using **Socket.IO** (`socket.io` and `socket.io-client`), providing live connection status, a real-time notification bell, user broadcast announcements, toast alerts, and automatic UI synchronization.

---

## 2. ALGORITHM
1. **Initialize Socket.IO Server (`backend/server.js`):**
   - Wrap the Express `app` with `http.createServer(app)` and attach `new Server(server, { cors: ... })`.
   - Store the `io` instance on Express via `app.set("io", io)`.
   - On `"connection"`, emit `"travel:notification"` (`Connected to TravelMate Live`) to the client.
   - Listen for `"travel:announce"` from clients and broadcast `"travel:notification"` to all connected clients via `io.emit()`.
2. **Emit Events from REST Routes (`backend/routes/`):**
   - In `destinationRoutes.js`, emit `"destination:updated"` and `"travel:notification"` on `POST /` and `DELETE /:id`.
   - In `budgetRoutes.js` and `videoRoutes.js`, emit `"travel:notification"` on `POST /`.
3. **Connect React Client (`SocketContext` in `frontend/src/App.jsx`):**
   - Connect `io(SOCKET_URL, { transports: ['websocket', 'polling'] })` when authenticated.
   - Update `connected` state (`Live` / `Offline` pill), prepend incoming `"travel:notification"` items to `notifications`, increment `unreadCount`, and show a 4.5-second `live-toast` popup.
   - Increment `refreshKey` on `"destination:updated"` so `useData` automatically re-fetches updated MongoDB data.
4. **Notification Bell & Broadcast UI (`Shell`):**
   - Render the Bell button with unread badge, dropdown history panel, and broadcast input calling `announce(noteInput)`.

---

## 3. SOFTWARE REQUIRED
- **Backend:** Node.js, Express.js (`^5.3.0`), `socket.io` (`^4.8.4`), Mongoose (`^9.13.6`)
- **Frontend:** React (`^19.3.1`), `socket.io-client` (`^4.8.4`), Lucide React (`^1.94.0`), Vite (`^8.4.3`)
- **Database:** MongoDB Atlas

---

## 4. PROGRAM

### Socket.IO Server Setup (`Source Code/backend/server.js` excerpt)
```javascript
const http = require("http");
const express = require("express");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST", "DELETE"]
  }
});

app.set("io", io);

io.on("connection", (socket) => {
  socket.emit("travel:notification", {
    id: `welcome-${Date.now()}`,
    type: "system",
    title: "Connected to TravelMate Live",
    message: "Real-time destination and travel updates are active.",
    timestamp: new Date().toISOString()
  });

  socket.on("travel:announce", (payload) => {
    if (!payload || !payload.message) return;
    io.emit("travel:notification", {
      id: `announce-${Date.now()}`,
      type: payload.type || "info",
      title: payload.title || "Live Travel Update",
      message: String(payload.message).slice(0, 240),
      timestamp: new Date().toISOString()
    });
  });
});
```

### React Socket.IO Client (`Source Code/frontend/src/App.jsx` excerpt)
```jsx
useEffect(() => {
  if (!token) {
    setConnected(false);
    return;
  }
  const socket = io(SOCKET_URL, { transports: ['websocket', 'polling'] });
  setSocketRef(socket);
  socket.on('connect', () => setConnected(true));
  socket.on('disconnect', () => setConnected(false));
  socket.on('travel:notification', note => {
    setNotifications(prev => [note, ...prev].slice(0, 15));
    setUnreadCount(c => c + 1);
    setToast(note);
  });
  socket.on('destination:updated', () => setRefreshKey(k => k + 1));
  return () => {
    socket.disconnect();
    setSocketRef(null);
  };
}, [token]);
```

*(Complete source code is available in `Source Code/backend/` and `Source Code/frontend/`.)*

---

## 5. OUTPUT
- Upon signing in, the topbar displays the green `Live` pill and receives the `Connected to TravelMate Live` toast notification.
- Opening the Notification Bell and sending a broadcast immediately delivers the message to all connected clients.
- Creating or deleting a destination or adding a budget/video triggers real-time notifications and refreshes connected views.
- Actual execution screenshots should be saved in `Output/`.

---

## 6. RESULT
Real-time WebSocket communication using **Socket.IO** was successfully implemented and verified in **TravelMate**.
