// src/services/vnptSummary.service.js
const axios = require("axios");
const fs = require("fs");
const {
  VNPT_BASE_URL,
  VNPT_TOKEN_ID,
  VNPT_TOKEN_KEY,
  VNPT_ACCESS_TOKEN,
} = require("../config/vnpt");
const { recognizeFromFileAsync } = require("./vnptSTT.service");

// Gọi API tóm tắt theo dòng thời gian
async function summarizeByTimeline(text, languageCode = "vi-VN") {
  const url = `${VNPT_BASE_URL}/eval-emotion-service/v1/conversation/summary`;

  const body = {
    text, // transcript từ STT
    languageCode, // 'vi-VN' hoặc 'en-US'
    endMeeting: true,
  };

  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${VNPT_ACCESS_TOKEN}`,
    "Token-id": VNPT_TOKEN_ID,
    "Token-key": VNPT_TOKEN_KEY,
  };

  const res = await axios.post(url, body, { headers });
  const data = res.data;
  const summary = data?.object?.summary || null;

  return { summary, raw: data };
}

// Pipeline: audio -> STT Async -> summary
async function transcribeAndSummarize(localFilePath) {
  const sttResult = await recognizeFromFileAsync(localFilePath, null, {
    pollIntervalMs: 10_000, // tuỳ chỉnh
    maxPollTimes: 60, // tối đa 10 phút
  });

  if (sttResult.status !== "OK" || !sttResult.transcript) {
    throw new Error(`STT Async chưa có kết quả, status = ${sttResult.status}`);
  }

  const transcript = sttResult.transcript;

  const summaryResult = await summarizeByTimeline(transcript, "vi-VN");

  return {
    transcript,
    audioDuration: sttResult.audioDuration,
    summary: summaryResult.summary,
    sttRaw: sttResult.raw,
    summaryRaw: summaryResult.raw,
  };
}

module.exports = { summarizeByTimeline, transcribeAndSummarize };
