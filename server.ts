import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import dotenv from "dotenv";

dotenv.config();

const db = new Database("confessions.db");

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS confessions (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    content TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Seed data if empty
const count = db.prepare("SELECT COUNT(*) as count FROM confessions").get() as { count: number };
if (count.count === 0) {
  const seed = [
    "I still listen to the voice messages you left me three years ago just to remember what your laugh sounded like.",
    "I told everyone I moved for a better job, but I really just wanted to be in a city where nobody knew my name.",
    "I've been pretending to like jazz for five years because my partner loves it. I actually find it stressful.",
    "I sometimes drive to the airport just to watch people reunite. It makes me believe in love again."
  ];
  const stmt = db.prepare("INSERT INTO confessions (content, status) VALUES (?, 'approved')");
  seed.forEach(c => stmt.run(c));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes
  app.post("/api/contact", (req, res) => {
    const { name, email, message } = req.body;
    try {
      db.prepare("INSERT INTO messages (name, email, message) VALUES (?, ?, ?)").run(name, email, message);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/confessions", (req, res) => {
    const { content } = req.body;
    if (!content || content.length > 1000) {
      return res.status(400).json({ error: "Invalid content" });
    }

    try {
      const stmt = db.prepare("INSERT INTO confessions (content) VALUES (?)");
      stmt.run(content);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.get("/api/confessions/public", (req, res) => {
    try {
      const confessions = db.prepare("SELECT * FROM confessions WHERE status = 'approved' ORDER BY created_at DESC LIMIT 20").all();
      res.json(confessions);
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.post("/api/admin/login", (req, res) => {
    const { password } = req.body;
    const adminPassword = process.env.ADMIN_PASSWORD || "admin123";
    if (password === adminPassword) {
      res.json({ success: true });
    } else {
      res.status(401).json({ error: "Unauthorized" });
    }
  });

  app.get("/api/admin/confessions", (req, res) => {
    try {
      const confessions = db.prepare("SELECT * FROM confessions ORDER BY created_at DESC").all();
      res.json(confessions);
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.patch("/api/admin/confessions/:id/approve", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("UPDATE confessions SET status = 'approved' WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  app.delete("/api/admin/confessions/:id", (req, res) => {
    const { id } = req.params;
    try {
      db.prepare("DELETE FROM confessions WHERE id = ?").run(id);
      res.json({ success: true });
    } catch (err) {
      res.status(500).json({ error: "Database error" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(process.cwd(), "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(process.cwd(), "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
