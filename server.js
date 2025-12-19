// server.js
console.log(">>> THIS IS ROOT server.js <<<");
require("dotenv").config();
const express = require("express");
const pool = require("./src/config/db"); // nếu bạn đã tạo db.js
const sttRoutes = require("./src/routes/stt.routes"); // route STT nếu đã tạo
const sttSummaryRoutes = require("./src/routes/sttSummary.route");

const app = express();
app.use(express.json());

// test DB 1 lần khi server khởi động
(async () => {
  try {
    const [rows] = await pool.query("SELECT 1 AS test");
    console.log("DB OK:", rows[0]);
  } catch (e) {
    console.error("DB ERROR:", e.message);
  }
})();

// routes
app.use("/api/stt", sttRoutes); // nếu đã có
app.get("/", (req, res) => res.send("VNPT STT backend is running"));
app.use(sttSummaryRoutes);
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
