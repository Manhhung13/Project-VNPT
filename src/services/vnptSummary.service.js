// src/services/vnptSummary.service.js
const axios = require("axios");
const { v4: uuidv4 } = require("uuid");
const {
  VNPT_BASE_URL,
  VNPT_TOKEN_ID,
  VNPT_TOKEN_KEY,
  VNPT_ACCESS_TOKEN,
} = require("../config/vnpt");
const { recognizeFromFileAsync } = require("./vnptSTT.service");
const { createMeeting, createActionItem } = require("../utils/db.helper");

// Call VNPT summary API
async function summarizeByTimeline(text, languageCode = "vi-VN") {
  const url = `${VNPT_BASE_URL}/eval-emotion-service/v1/conversation/summary`;

  const body = {
    text,
    languageCode,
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

// Extract action items from transcript using simple pattern matching
function extractActionItems(transcript) {
  const actionItems = [];

  // Common action keywords in Vietnamese and English
  const actionKeywords = [
    "sẽ làm",
    "cần làm",
    "phải làm",
    "nhiệm vụ",
    "công việc",
    "deadline",
    "hạn chót",
    "will do",
    "need to",
    "must do",
    "task",
    "action",
    "follow up",
    "theo dõi",
  ];

  const sentences = transcript.split(/[.!?]\s+/);

  sentences.forEach((sentence) => {
    const lowerSentence = sentence.toLowerCase();

    // Check if sentence contains action keywords
    const hasActionKeyword = actionKeywords.some((keyword) =>
      lowerSentence.includes(keyword.toLowerCase())
    );

    if (hasActionKeyword && sentence.length > 20) {
      // Extract potential assignee (names often capitalized)
      const words = sentence.split(" ");
      let assignedTo = null;

      // Simple name detection (2 consecutive capitalized words)
      for (let i = 0; i < words.length - 1; i++) {
        if (
          words[i][0] === words[i][0].toUpperCase() &&
          words[i + 1][0] === words[i + 1][0].toUpperCase()
        ) {
          assignedTo = `${words[i]} ${words[i + 1]}`;
          break;
        }
      }

      actionItems.push({
        title: sentence.trim().substring(0, 100),
        description: sentence.trim(),
        assignedTo,
        transcript: sentence.trim(),
        priority: "medium",
        status: "pending",
      });
    }
  });

  return actionItems;
}

// Main pipeline: transcribe, summarize, extract action items, save to DB
async function transcribeAndSummarize(localFilePath, meetingTitle = null) {
  // Step 1: Transcribe audio
  const sttResult = await recognizeFromFileAsync(localFilePath, null, {
    pollIntervalMs: 10_000,
    maxPollTimes: 60,
  });

  if (sttResult.status !== "OK" || !sttResult.transcript) {
    throw new Error(`STT Async failed, status = ${sttResult.status}`);
  }

  const transcript = sttResult.transcript;

  // Step 2: Get summary
  const summaryResult = await summarizeByTimeline(transcript, "vi-VN");

  // Step 3: Extract action items
  const extractedActionItems = extractActionItems(transcript);

  // Step 4: Save meeting to database
  const meeting = await createMeeting({
    title: meetingTitle || `Meeting ${new Date().toISOString()}`,
    date: new Date().toISOString().split("T")[0],
    duration: sttResult.audioDuration,
    transcript,
    summary: summaryResult.summary,
    participants: [],
  });

  // Step 5: Save action items to database
  const savedActionItems = [];
  for (const item of extractedActionItems) {
    const savedItem = await createActionItem({
      ...item,
      meetingId: meeting.id,
    });
    savedActionItems.push(savedItem);
  }

  return {
    meeting,
    transcript,
    audioDuration: sttResult.audioDuration,
    summary: summaryResult.summary,
    actionItems: savedActionItems,
    sttRaw: sttResult.raw,
    summaryRaw: summaryResult.raw,
  };
}

module.exports = {
  summarizeByTimeline,
  extractActionItems,
  transcribeAndSummarize,
};
