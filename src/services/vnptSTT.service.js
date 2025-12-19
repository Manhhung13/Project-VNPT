// src/services/vnptStt.service.js
const axios = require("axios");
const FormData = require("form-data");
const fs = require("fs");
const { v4: uuidv4 } = require("uuid");
const {
  VNPT_BASE_URL,
  VNPT_TOKEN_ID,
  VNPT_TOKEN_KEY,
  VNPT_ACCESS_TOKEN,
} = require("../config/vnpt");

// Helper sleep
function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

//Bản sync giữ nguyên
async function recognizeFromFile(localFilePath) {
  const clientSession = uuidv4();

  const form = new FormData();
  form.append("audioFile", fs.createReadStream(localFilePath));
  form.append("clientSession", clientSession);

  const url = `${VNPT_BASE_URL}/stt-service/v1/grpc/standard`;

  const headers = {
    "Token-id": VNPT_TOKEN_ID,
    "Token-key": VNPT_TOKEN_KEY,
    Authorization: `Bearer ${VNPT_ACCESS_TOKEN}`,
    ...form.getHeaders(),
  };

  const res = await axios.post(url, form, { headers });
  const data = res.data;

  let transcript = null;
  let audioDuration = null;
  try {
    const obj = data.object || {};
    const results = obj.results || obj.result || [];
    if (
      results.length > 0 &&
      results[0].alternatives &&
      results[0].alternatives.length > 0
    ) {
      transcript = results[0].alternatives[0].transcript;
    }
    audioDuration = obj.audio_duration || obj.audioduration || null;
  } catch (e) {}

  return { clientSession, transcript, audioDuration, raw: data };
}

/**
 * Gọi API Speech to Text Async (gRPC)
 * Backend tự poll lại VNPT nếu status = "ACCEPTED".
 *
 * options:
 *  - pollIntervalMs: thời gian giữa 2 lần poll (default: 60000 ms = 1 phút)
 *  - maxPollTimes: tối đa số lần poll (default: 30 lần ~ 30 phút)
 */
async function recognizeFromFileAsync(
  localFilePath,
  clientSessionParam,
  options = {}
) {
  const clientSession = clientSessionParam || uuidv4();
  const pollIntervalMs = options.pollIntervalMs || 60_000; // 1 phút
  const maxPollTimes = options.maxPollTimes || 30; // tối đa 30 lần

  const url = `${VNPT_BASE_URL}/stt-service/v1/grpc/async/standard`;

  async function callOnce(filePathOrNull, clientSession) {
    const form = new FormData();
    if (filePathOrNull) {
      form.append("audioFile", fs.createReadStream(filePathOrNull));
    }
    form.append("clientSession", clientSession);

    const headers = {
      "Token-id": VNPT_TOKEN_ID,
      "Token-key": VNPT_TOKEN_KEY,
      Authorization: `Bearer ${VNPT_ACCESS_TOKEN}`,
      ...form.getHeaders(),
    };

    const res = await axios.post(url, form, { headers });
    const data = res.data;
    const obj = data.object || {};
    const status = obj.status || obj.Status || null;

    let transcript = null;
    let audioDuration = null;

    if (status === "OK") {
      try {
        const results = obj.results || obj.result || [];
        if (
          results.length > 0 &&
          results[0].alternatives &&
          results[0].alternatives.length > 0
        ) {
          transcript = results[0].alternatives[0].transcript;
        }
        audioDuration = obj.audio_duration || obj.audioduration || null;
      } catch (e) {}
    }

    return {
      clientSession,
      status,
      transcript,
      audioDuration,
      raw: data,
    };
  }

  // Lần 1: gửi kèm file
  let result = await callOnce(localFilePath, clientSession);

  // Nếu ACCEPTED thì backend tự poll tiếp
  let times = 0;
  while (result.status === "ACCEPTED" && times < maxPollTimes) {
    times += 1;
    await sleep(pollIntervalMs);
    // Poll lại: KHÔNG gửi file nữa, chỉ gửi clientSession
    result = await callOnce(null, clientSession);
  }

  // Nếu sau maxPollTimes vẫn chưa OK, trả về trạng thái cuối cùng (thường là vẫn ACCEPTED)
  return result;
}

module.exports = { recognizeFromFile, recognizeFromFileAsync };
