const express = require("express");
const cors = require("cors");

const meetingRoutes = require("./routes/meeting.routes");
const taskRoutes = require("./routes/task.routes");

const app = express();
app.use(cors());
app.use(express.json());

app.use("/api/meetings", meetingRoutes);
app.use("/api/tasks", taskRoutes);

module.exports = app;


