import express from "express";
import { createServer as createViteServer } from "vite";
import { WebSocketServer, WebSocket } from "ws";
import http from "http";
import Database from "better-sqlite3";

const db = new Database("krishiseva.db");

// Initialize DB
db.exec(`
  CREATE TABLE IF NOT EXISTS alerts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    crop TEXT,
    pest TEXT,
    location TEXT,
    lat REAL,
    lng REAL,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

async function startServer() {
  const app = express();
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server });
  const PORT = 3000;

  app.use(express.json());

  // WebSocket broadcast
  const broadcast = (data: any) => {
    wss.clients.forEach((client) => {
      if (client.readyState === WebSocket.OPEN) {
        client.send(JSON.stringify(data));
      }
    });
  };

  // API Routes
  app.get("/api/alerts", (req, res) => {
    const alerts = db.prepare("SELECT * FROM alerts ORDER BY timestamp DESC LIMIT 50").all();
    res.json(alerts);
  });

  app.post("/api/alerts", (req, res) => {
    const { crop, pest, location, lat, lng } = req.body;
    const stmt = db.prepare("INSERT INTO alerts (crop, pest, location, lat, lng) VALUES (?, ?, ?, ?, ?)");
    const info = stmt.run(crop, pest, location, lat, lng);
    
    const newAlert = { id: info.lastInsertRowid, crop, pest, location, lat, lng, timestamp: new Date().toISOString() };
    broadcast({ type: "NEW_ALERT", alert: newAlert });
    res.json(newAlert);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
