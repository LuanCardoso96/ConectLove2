import express from "express";
import pool from "../db/index.js";
import { Request, Response } from "express";

const router = express.Router();

// POST /api/likes - Criar like/pass
router.post("/", async (req: Request, res: Response) => {
  try {
    const { targetUserId, action } = req.body;
    const userId = req.headers["x-user-id"] as string;

    if (!userId || !targetUserId || !action) {
      return res.status(400).json({
        ok: false,
        error: "Missing required fields: userId, targetUserId, action"
      });
    }

    if (!["like", "pass"].includes(action)) {
      return res.status(400).json({
        ok: false,
        error: "Action must be 'like' or 'pass'"
      });
    }

    // Verificar se já existe like/pass
    const [existing] = await pool.query(
      "SELECT * FROM likes WHERE liker_user_id = ? AND liked_user_id = ?",
      [userId, targetUserId]
    );

    if (existing.length > 0) {
      return res.status(409).json({
        ok: false,
        error: "Like/pass already exists for this user"
      });
    }

    // Criar like/pass
    const [result] = await pool.query(
      "INSERT INTO likes (liker_user_id, liked_user_id, action, created_at) VALUES (?, ?, ?, NOW())",
      [userId, targetUserId, action]
    );

    let matched = false;
    let matchId = null;

    // Se for like, verificar se há match
    if (action === "like") {
      const [mutualLike] = await pool.query(
        "SELECT * FROM likes WHERE liker_user_id = ? AND liked_user_id = ? AND action = 'like'",
        [targetUserId, userId]
      );

      if (mutualLike.length > 0) {
        // Criar match
        const [matchResult] = await pool.query(
          "INSERT INTO matches (user1_id, user2_id, created_at) VALUES (?, ?, NOW())",
          [userId, targetUserId]
        );
        
        matched = true;
        matchId = (matchResult as any).insertId;
      }
    }

    res.json({
      ok: true,
      likeId: (result as any).insertId,
      matched,
      matchId,
      action
    });

  } catch (error: any) {
    console.error("Error creating like:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

// GET /api/likes - Listar likes do usuário
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = req.headers["x-user-id"] as string;
    const { type = "sent" } = req.query; // sent ou received

    if (!userId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    let query: string;
    let params: any[];

    if (type === "sent") {
      query = `
        SELECT l.*, u.name as liked_user_name, u.email as liked_user_email
        FROM likes l
        JOIN users u ON l.liked_user_id = u.id
        WHERE l.liker_user_id = ?
        ORDER BY l.created_at DESC
      `;
      params = [userId];
    } else {
      query = `
        SELECT l.*, u.name as liker_user_name, u.email as liker_user_email
        FROM likes l
        JOIN users u ON l.liker_user_id = u.id
        WHERE l.liked_user_id = ?
        ORDER BY l.created_at DESC
      `;
      params = [userId];
    }

    const [likes] = await pool.query(query, params);

    res.json({
      ok: true,
      likes,
      count: likes.length
    });

  } catch (error: any) {
    console.error("Error fetching likes:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

export default router;
