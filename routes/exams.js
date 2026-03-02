const router  = require("express").Router();
const db      = require("../config/db");
const protect = require("../middleware/auth");

router.get("/my", protect, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM exams WHERE student_id = ? ORDER BY exam_date ASC", [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/my-summary", protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT SUM(CASE WHEN status = 'upcoming' THEN 1 ELSE 0 END) AS pending, SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END) AS completed FROM exams WHERE student_id = ?",
      [req.user.id]
    );
    res.json({ pending: Number(rows[0].pending || 0), completed: Number(rows[0].completed || 0) });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { title, subject, exam_date, duration, student_id, total_marks } = req.body;
    const [result] = await db.query(
      "INSERT INTO exams (title, subject, exam_date, duration, student_id, total_marks) VALUES (?, ?, ?, ?, ?, ?)",
      [title, subject, exam_date || null, duration || null, student_id || null, total_marks || 100]
    );
    res.status(201).json({ id: result.insertId, message: "Exam created." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;