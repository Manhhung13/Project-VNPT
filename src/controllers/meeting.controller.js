const db = require("../config/db");

exports.createMeeting = async (req, res) => {
  const { title, summary } = req.body;

  const [result] = await db.query(
    "INSERT INTO meetings (title, summary) VALUES (?, ?)",
    [title, summary]
  );

  res.json({ meeting_id: result.insertId });
};

exports.getMeeting = async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM meetings WHERE id = ?",
    [req.params.id]
  );

  res.json(rows[0]);
};
