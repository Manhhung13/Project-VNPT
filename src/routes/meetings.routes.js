// src/routes/meetings.routes.js
const express = require("express");
const {
  createMeeting,
  getMeetingById,
  getAllMeetings,
  getAllActionItems,
} = require("../utils/db.helper");

const router = express.Router();

// GET /api/meetings - Get all meetings
router.get("/", async (req, res) => {
  try {
    const meetings = await getAllMeetings();
    res.json({
      success: true,
      count: meetings.length,
      data: meetings,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch meetings",
      detail: err.message,
    });
  }
});

// GET /api/meetings/:id - Get single meeting
router.get("/:id", async (req, res) => {
  try {
    const meeting = await getMeetingById(req.params.id);

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: "Meeting not found",
      });
    }

    res.json({
      success: true,
      data: meeting,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch meeting",
      detail: err.message,
    });
  }
});

// GET /api/meetings/:id/action-items - Get action items for a meeting
router.get("/:id/action-items", async (req, res) => {
  try {
    const meeting = await getMeetingById(req.params.id);

    if (!meeting) {
      return res.status(404).json({
        success: false,
        error: "Meeting not found",
      });
    }

    const actionItems = await getAllActionItems({
      meetingId: req.params.id,
    });

    res.json({
      success: true,
      count: actionItems.length,
      data: actionItems,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch action items",
      detail: err.message,
    });
  }
});

// POST /api/meetings - Create new meeting
router.post("/", async (req, res) => {
  try {
    const { title, date, duration, transcript, summary, participants } =
      req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: "Title is required",
      });
    }

    const newMeeting = await createMeeting({
      title,
      date: date || new Date().toISOString().split("T")[0],
      duration,
      transcript,
      summary,
      participants: participants || [],
    });

    res.status(201).json({
      success: true,
      data: newMeeting,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to create meeting",
      detail: err.message,
    });
  }
});

module.exports = router;
