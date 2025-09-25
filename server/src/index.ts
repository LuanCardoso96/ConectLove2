import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import dotenv from "dotenv";
import pool from "./db/index.js";
import likeRoutes from "./routes/likes.js";
import matchRoutes from "./routes/matches.js";
import chatRoutes from "./routes/chats.js";
import userRoutes from "./routes/users.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware de segurança
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:3000",
  credentials: true
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // máximo 100 requests por IP
  message: "Muitas tentativas, tente novamente em 15 minutos"
});
app.use(limiter);

app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get("/health/db", async (_req, res) => {
  try {
    const [versionResult] = await pool.query("SELECT VERSION() AS version");
    const [usersResult] = await pool.query("SELECT COUNT(*) AS users FROM users");
    const [profilesResult] = await pool.query("SELECT COUNT(*) AS profiles FROM profiles");
    
    res.json({ 
      ok: true, 
      mysql: versionResult[0].version, 
      users: usersResult[0].users,
      profiles: profilesResult[0].profiles,
      timestamp: new Date().toISOString()
    });
  } catch (e: any) {
    console.error("Health check error:", e);
    res.status(500).json({ 
      ok: false, 
      error: e.message,
      timestamp: new Date().toISOString()
    });
  }
});

// Health check simples
app.get("/health", (_req, res) => {
  res.json({ 
    ok: true, 
    message: "ConectLove API is running",
    timestamp: new Date().toISOString()
  });
});

// Rotas da API
app.use("/api/likes", likeRoutes);
app.use("/api/matches", matchRoutes);
app.use("/api/chats", chatRoutes);
app.use("/api/users", userRoutes);

// Middleware de erro global
app.use((err: any, req: express.Request, res: express.Response, next: express.NextFunction) => {
  console.error("Global error handler:", err);
  res.status(500).json({
    ok: false,
    error: process.env.NODE_ENV === 'production' ? 'Internal server error' : err.message
  });
});

// Rota 404
app.use("*", (req, res) => {
  res.status(404).json({
    ok: false,
    error: "Endpoint not found",
    path: req.originalUrl
  });
});

app.listen(PORT, () => {
  console.log(`🚀 ConectLove API running on port ${PORT}`);
  console.log(`📊 Health check: http://localhost:${PORT}/health/db`);
});

export default app;
