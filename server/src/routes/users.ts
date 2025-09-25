import express from "express";
import pool from "../db/index.js";
import { Request, Response } from "express";

const router = express.Router();

// GET /api/users/profiles - Listar perfis para swipe
router.get("/profiles", async (req: Request, res: Response) => {
  try {
    const userId = req.headers["x-user-id"] as string;
    const { gender, seeking, limit = 20 } = req.query;

    if (!userId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    // Buscar perfis que o usuário ainda não viu
    let query = `
      SELECT p.*, u.name, u.email
      FROM profiles p
      JOIN users u ON p.user_id = u.id
      WHERE p.user_id != ?
      AND p.id NOT IN (
        SELECT liked_user_id FROM likes WHERE liker_user_id = ?
      )
    `;
    
    const params: any[] = [userId, userId];

    // Filtro por gênero se especificado
    if (gender && gender !== 'Ambos') {
      query += " AND p.gender = ?";
      params.push(gender);
    }

    query += " ORDER BY RAND() LIMIT ?";
    params.push(Number(limit));

    const [profiles] = await pool.query(query, params);

    res.json({
      ok: true,
      profiles,
      count: profiles.length
    });

  } catch (error: any) {
    console.error("Error fetching profiles:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

// GET /api/users/:userId - Detalhes de um usuário
router.get("/:userId", async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.headers["x-user-id"] as string;

    if (!currentUserId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    const [users] = await pool.query(`
      SELECT u.*, p.*
      FROM users u
      LEFT JOIN profiles p ON u.id = p.user_id
      WHERE u.id = ?
    `, [userId]);

    if (users.length === 0) {
      return res.status(404).json({
        ok: false,
        error: "User not found"
      });
    }

    res.json({
      ok: true,
      user: users[0]
    });

  } catch (error: any) {
    console.error("Error fetching user:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

// PUT /api/users/:userId - Atualizar dados do usuário
router.put("/:userId", async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;
    const currentUserId = req.headers["x-user-id"] as string;
    const updateData = req.body;

    if (!currentUserId) {
      return res.status(400).json({
        ok: false,
        error: "Missing userId header"
      });
    }

    if (currentUserId !== userId) {
      return res.status(403).json({
        ok: false,
        error: "Can only update your own profile"
      });
    }

    // Campos permitidos para atualização
    const allowedFields = ['name', 'email', 'age', 'bio', 'gender', 'seeking', 'location'];
    const filteredData = Object.keys(updateData)
      .filter(key => allowedFields.includes(key))
      .reduce((obj, key) => {
        obj[key] = updateData[key];
        return obj;
      }, {} as any);

    if (Object.keys(filteredData).length === 0) {
      return res.status(400).json({
        ok: false,
        error: "No valid fields to update"
      });
    }

    const setClause = Object.keys(filteredData).map(key => `${key} = ?`).join(', ');
    const values = Object.values(filteredData);
    values.push(userId);

    await pool.query(
      `UPDATE users SET ${setClause} WHERE id = ?`,
      values
    );

    res.json({
      ok: true,
      message: "User updated successfully",
      updatedFields: Object.keys(filteredData)
    });

  } catch (error: any) {
    console.error("Error updating user:", error);
    res.status(500).json({
      ok: false,
      error: error.message
    });
  }
});

export default router;
