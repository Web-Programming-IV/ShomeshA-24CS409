const http = require("http");
const express = require("express");
const cors = require("cors");
const { Server } = require("socket.io");
require("dotenv").config();

// Database connection
const connectDB = require("./config/db");

// Routes
const destinationRoutes = require("./routes/destinationRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const userRoutes = require("./routes/userRoutes");
const videoRoutes = require("./routes/videoRoutes");

const app = express();
const server = http.createServer(app);

// Socket.IO real-time server (EXP 7)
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

// Middleware
app.use(cors({
  origin: "http://localhost:5173"
}));

app.use(express.json());

// Home route
app.get("/", (req, res) => {
  res.send("Welcome to TravelMate Backend Server!");
});

// Test API
app.get("/api/test", (req, res) => {
  res.json({
    success: true,
    message: "TravelMate Backend is working!"
  });
});

// Destination API
app.use("/api/destinations", destinationRoutes);

// Budget API
app.use("/api/budgets", budgetRoutes);
app.use("/api/users", userRoutes);
app.use("/api/videos", videoRoutes);

// Start server
const startServer = async () => {
  await connectDB();

  const PORT = process.env.PORT || 5000;

  server.listen(PORT, () => {
    console.log(`TravelMate Server running on port ${PORT}`);
  });
};

startServer();
