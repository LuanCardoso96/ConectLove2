import express from "express";
import pool from "../db/index.js";
import { Request, Response } from "express";

const router = express.Router();

// GET /api/matches - Listar matches do usuário
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = req.headers["x-user-id"] as string;

    if (!userId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    const [matches] = await pool.query(`
      SELECT m.*, 
             CASE 
               WHEN m.user1_id = ? THEN u2.name
               ELSE u1.name
             END as match_name,
             CASE 
               WHEN m.user1_id = ? THEN u2.email
               ELSE u1.email
             END as match_email,
             CASE 
               WHEN m.user1_id = ? THEN u2.id
               ELSE u1.id
             END as match_user_id
      FROM matches m
      JOIN users u1 ON m.user1_id = u1.id
      JOIN users u2 ON m.user2_id = u2.id
      WHERE m.user1_id = ? OR m.user2_id = ?
      ORDER BY m.created_at DESC
    `, [userId, userId, userId, userId, userId]);

    res.json({
      ok: true,
      matches,
      count: matches.length
    });

  } catch (error: any) {
    console.error("Error fetching matches:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

// GET /api/matches/:matchId - Detalhes de um match específico
router.get("/:matchId", async (req: Request, res: Response) => {
  try {
    const { matchId } = req.params;
    const userId = req.headers["x-user-id"] as string;

    if (!userId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    const [matches] = await pool.query(`
      SELECT m.*, 
             CASE 
               WHEN m.user1_id = ? THEN u2.name
               ELSE u1.name
             END as match_name,
             CASE 
               WHEN m.user1_id = ? THEN u2.email
               ELSE u1.email
             END as match_email,
             CASE 
               WHEN m.user1_id = ? THEN u2.id
               ELSE u1.id
             END as match_user_id
      FROM matches m
      JOIN users u1 ON m.user1_id = u1.id
      JOIN users u2 ON m.user2_id = u2.id
      WHERE m.id = ? AND (m.user1_id = ? OR m.user2_id = ?)
    `, [userId, userId, userId, matchId, userId, userId]);

    if (matches.length === 0) {
      return res.status(404).json({
        ok: false,
        error: "Match not found"
      });
    }

    res.json({
      ok: true,
      match: matches[0]
    });

  } catch (error: any) {
    console.error("Error fetching match:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

export default router;
