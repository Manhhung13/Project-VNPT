const db = require("../config/db");
const extractTasks = require("../utils/taskExtractor");

exports.generateTasks = async (req, res) => {
  const meetingId = req.params.id;

  const [meetings] = await db.query(
    "SELECT summary FROM meetings WHERE id = ?",
    [meetingId]
  );

  if (meetings.length === 0) {
    return res.status(404).json({ error: "Meeting not found" });
  }

  const tasks = extractTasks(meetings[0].summary);

  for (const task of tasks) {
    await db.query(
      "INSERT INTO tasks (meeting_id, task_name, assignee, deadline, status) VALUES (?, ?, ?, ?, ?)",
      [
        meetingId,
        task.task_name,
        task.assignee,
        task.deadline,
        task.status
      ]
    );
  }

  res.json({ tasks });
};

exports.getTasks = async (req, res) => {
  const [rows] = await db.query(
    "SELECT * FROM tasks WHERE meeting_id = ?",
    [req.query.meeting_id]
  );

  res.json(rows);
};
