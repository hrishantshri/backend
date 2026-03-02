const router  = require("express").Router();
const db      = require("../config/db");
const protect = require("../middleware/auth");

router.post("/mark", protect, async (req, res) => {
  try {
    const { records } = req.body;
    const values = records.map(r => [r.student_id, r.subject, r.date, r.status || "present", req.user.id]);
    await db.query("INSERT INTO attendance (student_id, subject, date, status, marked_by) VALUES ?", [values]);
    res.status(201).json({ message: "Attendance marked successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/my-summary", protect, async (req, res) => {
  try {
    const subjects = ["DBMS", "CSD", "EVS", "PC", "MM1"];
    const [rows] = await db.query(
      "SELECT subject, COUNT(*) AS total, SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present_count FROM attendance WHERE student_id = ? GROUP BY subject",
      [req.user.id]
    );
    const summary = subjects.map(sub => {
      const found   = rows.find(r => r.subject === sub);
      const total   = found ? Number(found.total)         : 0;
      const present = found ? Number(found.present_count) : 0;
      return { subject: sub, present, total, percentage: total ? Math.round((present / total) * 100) : 0 };
    });
    res.json({ summary });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get("/recent", protect, async (req, res) => {
  try {
    const [rows] = await db.query(
      "SELECT a.*, u.name AS marked_by_name FROM attendance a LEFT JOIN users u ON a.marked_by = u.id WHERE a.student_id = ? ORDER BY a.date DESC LIMIT 10",
      [req.user.id]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;