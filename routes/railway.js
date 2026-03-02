const router  = require("express").Router();
const db      = require("../config/db");
const protect = require("../middleware/auth");

router.get("/my", protect, async (req, res) => {
  try {
    const [rows] = await db.query("SELECT * FROM railway_concession WHERE student_id = ? ORDER BY applied_at DESC", [req.user.id]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post("/apply", protect, async (req, res) => {
  try {
    const { from_station, to_station, travel_class, duration } = req.body;
    const [result] = await db.query(
      "INSERT INTO railway_concession (student_id, from_station, to_station, travel_class, duration) VALUES (?, ?, ?, ?, ?)",
      [req.user.id, from_station, to_station, travel_class || "second", duration || "monthly"]
    );
    res.status(201).json({ id: result.insertId, message: "Application submitted." });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;