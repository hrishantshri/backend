const express = require("express");
const cors    = require("cors");
const dotenv  = require("dotenv");
const db      = require("./config/db");

dotenv.config();

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

app.use("/api/auth",       require("./routes/auth"));
app.use("/api/students",   require("./routes/students"));
app.use("/api/attendance", require("./routes/attendance"));
app.use("/api/homework",   require("./routes/homework"));
app.use("/api/exams",      require("./routes/exams"));
app.use("/api/railway",    require("./routes/railway"));

app.get("/", (req, res) => {
  res.json({ message: "EduDash API is running ✅" });
});

const PORT = process.env.PORT || 5000;

db.query("SELECT 1")
  .then(() => {
    console.log("✅ MySQL connected successfully");
    app.listen(PORT, () =>
      console.log(`🚀 Server running on http://localhost:${PORT}`)
    );
  })
  .catch((err) => {
    console.error("❌ MySQL connection failed:", err.message);
  });