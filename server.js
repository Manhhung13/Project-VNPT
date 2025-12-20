// server.js
console.log(">>> THIS IS ROOT server.js <<<");
require("dotenv").config();
const express = require("express");
const pool = require("./src/config/db");
const { initDB } = require("./src/utils/db.helper");

// Routes
const sttRoutes = require("./src/routes/stt.routes");
const sttSummaryRoutes = require("./src/routes/sttSummary.route");
const actionItemsRoutes = require("./src/routes/actionItems.routes");
const meetingsRoutes = require("./src/routes/meetings.routes");

const app = express();
app.use(express.json());

// Initialize JSON database
(async () => {
  try {
    await initDB();
    console.log("JSON DB initialized");
  } catch (e) {
    console.error("JSON DB init error:", e.message);
  }
})();

// Test MySQL DB connection
(async () => {
  try {
    const [rows] = await pool.query("SELECT 1 AS test");
    console.log("MySQL DB OK:", rows[0]);
  } catch (e) {
    console.error("MySQL DB ERROR:", e.message);
  }
})();

// Routes
app.get("/", (req, res) => res.send("VNPT STT backend is running"));
app.use("/api/stt", sttRoutes);
app.use("/api/stt", sttSummaryRoutes); // Keep this for backward compatibility
app.use("/api/action-items", actionItemsRoutes);
app.use("/api/meetings", meetingsRoutes);

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
