// src/config/vnpt.js
require("dotenv").config();

module.exports = {
  VNPT_BASE_URL: process.env.VNPT_BASE_URL,
  VNPT_TOKEN_ID: process.env.VNPT_TOKEN_ID, // BTC cấp
  VNPT_TOKEN_KEY: process.env.VNPT_TOKEN_KEY, // BTC cấp
  VNPT_ACCESS_TOKEN: process.env.VNPT_ACCESS_TOKEN, // BTC cấp (Bearer)
};
