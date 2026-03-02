const router  = require("express").Router();
const db      = require("../config/db");
const protect = require("../middleware/auth");

router.get("/", protect, async (req, res) => {
  try {
    const [students] = await db.query("SELECT id, name, email, role, student_id, course, year, semester FROM users WHERE role = 'student'");
    res.json(students);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/me", protect, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT id, name, email, role, student_id, course, year, semester FROM users WHERE id = ?", [req.user.id]);
    if (rows.length === 0) return res.status(404).json({ message: "User not found." });
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;