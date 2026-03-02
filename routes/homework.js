const router  = require("express").Router();
const db      = require("../config/db");
const protect = require("../middleware/auth");

router.get("/my", protect, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM homework WHERE student_id = ? ORDER BY due_date ASC", [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/", protect, async (req, res) => {
  try {
    const { title, subject, topic, due_date, priority, student_id } = req.body;
    const [result] = await db.query(
      "INSERT INTO homework (title, subject, topic, due_date, priority, student_id) VALUES (?, ?, ?, ?, ?, ?)",
      [title, subject, topic || null, due_date, priority || "medium", student_id || null]
    );
    res.status(201).json({ id: result.insertId, message: "Homework created." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.patch("/:id/status", protect, async (req, res) => {
  try {
    const { status } = req.body;
    const submittedAt = status === "submitted" ? new Date() : null;
    await db.query("UPDATE homework SET status = ?, submitted_at = ? WHERE id = ? AND student_id = ?", [status, submittedAt, req.params.id, req.user.id]);
    res.json({ message: "Homework status updated." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;