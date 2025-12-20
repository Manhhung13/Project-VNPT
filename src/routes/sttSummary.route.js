// src/routes/sttSummary.route.js
const express = require("express");
const multer = require("multer");
const fs = require("fs");
const upload = multer({ dest: "uploads/" });

const { transcribeAndSummarize } = require("../services/vnptSummary.service");

const router = express.Router();

/**
 * POST /api/stt/async-summary
 * Upload audio file, transcribe, summarize, and extract action items
 * Saves everything to JSON database
 */
router.post("/async-summary", upload.single("file"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "Missing file" });
    }

    const localPath = req.file.path;
    const meetingTitle = req.body.meetingTitle || null;

    // Process: transcribe + summarize + extract action items + save to DB
    const result = await transcribeAndSummarize(localPath, meetingTitle);

    // Clean up uploaded file
    fs.unlink(localPath, () => {});

    return res.json({
      success: true,
      message: "Processing complete",
      data: {
        meetingId: result.meeting.id,
        transcript: result.transcript,
        audioDuration: result.audioDuration,
        summary: result.summary,
        actionItems: result.actionItems,
        actionItemsCount: result.actionItems.length,
      },
    });
  } catch (err) {
    console.error("Error in async-summary:", err);
    return res.status(500).json({
      success: false,
      error: "Error transcribe & summarize",
      detail: err.message,
    });
  }
});

module.exports = router;
