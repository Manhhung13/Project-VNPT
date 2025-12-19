// src/routes/stt.routes.js
const express = require("express");
const fs = require("fs");
const upload = require("../middleware/upload");
const { recognizeFromFileAsync } = require("../services/vnptSTT.service");

const router = express.Router();

/**
 * POST /api/stt/recognize-async
 * - Nếu có file: gọi lần đầu (gửi file + clientSession mới)
 * - Nếu không có file nhưng có clientSession trong body: poll kết quả (không gửi file)
 */
router.post("/recognize-async", upload.single("file"), async (req, res) => {
  try {
    const clientSessionFromBody = req.body.clientSession || null;

    // Trường hợp 1: lần đầu – có file audio
    if (req.file) {
      const localPath = req.file.path;

      const result = await recognizeFromFileAsync(
        localPath,
        clientSessionFromBody
      );

      // Xoá file tạm sau khi gửi
      fs.unlink(localPath, () => {});

      return res.json({
        clientSession: result.clientSession, // lưu lại để poll
        status: result.status, // "ACCEPTED" hoặc "OK"
        transcript: result.transcript, // chỉ có khi status = "OK"
        audioDuration: result.audioDuration,
        vnptRaw: result.raw,
      });
    }

    // Trường hợp 2: poll lại – không gửi file, chỉ gửi clientSession
    if (!clientSessionFromBody) {
      return res.status(400).json({
        error: "Missing file or clientSession",
      });
    }

    const result = await recognizeFromFileAsync(null, clientSessionFromBody);

    return res.json({
      clientSession: result.clientSession,
      status: result.status,
      transcript: result.transcript,
      audioDuration: result.audioDuration,
      vnptRaw: result.raw,
    });
  } catch (err) {
    console.error(err.response?.data || err.message);
    return res.status(500).json({
      error: "Error calling VNPT STT Async",
      detail: err.response?.data || err.message,
    });
  }
});

module.exports = router;
