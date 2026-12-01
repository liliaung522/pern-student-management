import { Router } from "express";
import { pool } from "../db/pool.js";

const router = Router();

function validStudent(body) {
  const full_name = String(body.full_name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const course = String(body.course ?? "").trim();

  if (!full_name || !email || !course) {
    return { error: "Name, email, and course are all required." };
  }
  if (full_name.length > 120 || course.length > 120 || email.length > 255) {
    return { error: "One or more fields are too long." };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return { error: "Please enter a valid email address." };
  }
  return { student: { full_name, email, course } };
}

function validId(value) {
  return /^\d+$/.test(value) && Number(value) > 0;
}

// GET /api/students?search=...
router.get("/", async (req, res, next) => {
  try {
    const search = String(req.query.search ?? "").trim();
    const result = await pool.query(
      `SELECT id, full_name, email, course, created_at
       FROM students
       WHERE full_name ILIKE $1 OR email ILIKE $1 OR course ILIKE $1
       ORDER BY id DESC`,
      [`%${search}%`]
    );
    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

// GET /api/students/:id
router.get("/:id", async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid student ID." });
  try {
    const result = await pool.query(
      "SELECT id, full_name, email, course, created_at FROM students WHERE id = $1",
      [req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: "Student not found." });
    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

// POST /api/students
router.post("/", async (req, res, next) => {
  const checked = validStudent(req.body);
  if (checked.error) return res.status(400).json({ error: checked.error });

  try {
    const { full_name, email, course } = checked.student;
    const result = await pool.query(
      `INSERT INTO students (full_name, email, course)
       VALUES ($1, $2, $3)
       RETURNING id, full_name, email, course, created_at`,
      [full_name, email, course]
    );
    res.status(201).json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "That email address is already registered." });
    next(error);
  }
});

// PUT /api/students/:id
router.put("/:id", async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid student ID." });
  const checked = validStudent(req.body);
  if (checked.error) return res.status(400).json({ error: checked.error });

  try {
    const { full_name, email, course } = checked.student;
    const result = await pool.query(
      `UPDATE students
       SET full_name = $1, email = $2, course = $3
       WHERE id = $4
       RETURNING id, full_name, email, course, created_at`,
      [full_name, email, course, req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: "Student not found." });
    res.json(result.rows[0]);
  } catch (error) {
    if (error.code === "23505") return res.status(409).json({ error: "That email address is already registered." });
    next(error);
  }
});

// DELETE /api/students/:id
router.delete("/:id", async (req, res, next) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: "Invalid student ID." });
  try {
    const result = await pool.query(
      "DELETE FROM students WHERE id = $1 RETURNING id",
      [req.params.id]
    );
    if (!result.rowCount) return res.status(404).json({ error: "Student not found." });
    res.json({ message: "Student deleted successfully." });
  } catch (error) {
    next(error);
  }
});

export default router;
