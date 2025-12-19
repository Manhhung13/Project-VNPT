const express = require("express");
const router = express.Router();
const controller = require("../controllers/task.controller");

router.post("/from-meeting/:id", controller.generateTasks);
router.get("/", controller.getTasks);

module.exports = router;
