import express from "express";
import pool from "../db/index.js";
import { Request, Response } from "express";

const router = express.Router();

// GET /api/chats - Listar conversas do usuário
router.get("/", async (req: Request, res: Response) => {
  try {
    const userId = req.headers["x-user-id"] as string;

    if (!userId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    const [chats] = await pool.query(`
      SELECT DISTINCT m.id as match_id,
             CASE 
               WHEN m.user1_id = ? THEN u2.name
               ELSE u1.name
             END as chat_name,
             CASE 
               WHEN m.user1_id = ? THEN u2.id
               ELSE u1.id
             END as chat_user_id,
             msg.content as last_message,
             msg.created_at as last_message_time,
             msg.sender_id as last_message_sender
      FROM matches m
      JOIN users u1 ON m.user1_id = u1.id
      JOIN users u2 ON m.user2_id = u2.id
      LEFT JOIN messages msg ON msg.match_id = m.id
      WHERE (m.user1_id = ? OR m.user2_id = ?)
      AND (msg.id IS NULL OR msg.id = (
        SELECT MAX(id) FROM messages WHERE match_id = m.id
      ))
      ORDER BY COALESCE(msg.created_at, m.created_at) DESC
    `, [userId, userId, userId, userId]);

    res.json({
      ok: true,
      chats,
      count: chats.length
    });

  } catch (error: any) {
    console.error("Error fetching chats:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

// GET /api/chats/:matchId/messages - Mensagens de uma conversa
router.get("/:matchId/messages", async (req: Request, res: Response) => {
  try {
    const { matchId } = req.params;
    const userId = req.headers["x-user-id"] as string;
    const { page = 1, limit = 50 } = req.query;

    if (!userId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    // Verificar se o usuário tem acesso ao match
    const [matchCheck] = await pool.query(
      "SELECT * FROM matches WHERE id = ? AND (user1_id = ? OR user2_id = ?)",
      [matchId, userId, userId]
    );

    if (matchCheck.length === 0) {
      return res.status(403).json({
        ok: false,
        error: "Access denied to this chat"
      });
    }

    const offset = (Number(page) - 1) * Number(limit);

    const [messages] = await pool.query(`
      SELECT m.*, u.name as sender_name
      FROM messages m
      JOIN users u ON m.sender_id = u.id
      WHERE m.match_id = ?
      ORDER BY m.created_at DESC
      LIMIT ? OFFSET ?
    `, [matchId, Number(limit), offset]);

    res.json({
      ok: true,
      messages,
      count: messages.length,
      page: Number(page),
      limit: Number(limit)
    });

  } catch (error: any) {
    console.error("Error fetching messages:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

// POST /api/chats/:matchId/messages - Enviar mensagem
router.post("/:matchId/messages", async (req: Request, res: Response) => {
  try {
    const { matchId } = req.params;
    const { content } = req.body;
    const userId = req.headers["x-user-id"] as string;

    if (!userId || !content) {
      return res.status(400).json({
        ok: false,
        error: "Missing required fields: userId, content"
      });
    }

    // Verificar se o usuário tem acesso ao match
    const [matchCheck] = await pool.query(
      "SELECT * FROM matches WHERE id = ? AND (user1_id = ? OR user2_id = ?)",
      [matchId, userId, userId]
    );

    if (matchCheck.length === 0) {
      return res.status(403).json({
        ok: false,
        error: "Access denied to this chat"
      });
    }

    // Criar mensagem
    const [result] = await pool.query(
      "INSERT INTO messages (match_id, sender_id, content, created_at) VALUES (?, ?, ?, NOW())",
      [matchId, userId, content]
    );

    res.json({
      ok: true,
      messageId: (result as any).insertId,
      content,
      senderId: userId,
      matchId
    });

  } catch (error: any) {
    console.error("Error sending message:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

export default router;
