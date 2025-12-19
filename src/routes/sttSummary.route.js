const express = require("express");
const multer = require("multer");
const fs = require("fs");
const upload = multer({ dest: "uploads/" });

const { transcribeAndSummarize } = require("../services/vnptSummary.service");

const router = express.Router();

router.post(
  "/api/stt/async-summary",
  upload.single("file"),
  async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ error: "Missing file" });
      }

      const localPath = req.file.path;

      const result = await transcribeAndSummarize(localPath);

      fs.unlink(localPath, () => {});

      return res.json({
        message: "OK",
        transcript: result.transcript,
        audioDuration: result.audioDuration,
        summary: result.summary,
      });
    } catch (err) {
      return res.status(500).json({
        error: "Error transcribe & summarize",
        detail: err.message,
      });
    }
  }
);

module.exports = router;
