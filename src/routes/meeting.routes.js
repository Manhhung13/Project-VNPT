const express = require("express");
const router = express.Router();
const controller = require("../controllers/meeting.controller");

router.post("/", controller.createMeeting);
router.get("/:id", controller.getMeeting);

module.exports = router;
