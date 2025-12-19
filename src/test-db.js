require("dotenv").config();
const db = require("./config/db");

async function test() {
  const [rows] = await db.query("SHOW TABLES");
  console.log(rows);
  process.exit();
}

test();
