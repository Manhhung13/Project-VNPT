// src/routes/actionItems.routes.js
const express = require("express");
const {
  getAllActionItems,
  getActionItemById,
  createActionItem,
  updateActionItem,
  deleteActionItem,
} = require("../utils/db.helper");

const router = express.Router();

// GET /api/action-items - Get all action items with optional filters
router.get("/", async (req, res) => {
  try {
    const filters = {
      status: req.query.status,
      assignedTo: req.query.assignedTo,
      meetingId: req.query.meetingId,
    };

    const items = await getAllActionItems(filters);
    res.json({
      success: true,
      count: items.length,
      data: items,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch action items",
      detail: err.message,
    });
  }
});

// GET /api/action-items/:id - Get single action item
router.get("/:id", async (req, res) => {
  try {
    const item = await getActionItemById(req.params.id);

    if (!item) {
      return res.status(404).json({
        success: false,
        error: "Action item not found",
      });
    }

    res.json({
      success: true,
      data: item,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to fetch action item",
      detail: err.message,
    });
  }
});

// POST /api/action-items - Create new action item
router.post("/", async (req, res) => {
  try {
    const {
      meetingId,
      title,
      description,
      assignedTo,
      dueDate,
      priority = "medium",
      status = "pending",
      transcript,
    } = req.body;

    if (!title) {
      return res.status(400).json({
        success: false,
        error: "Title is required",
      });
    }

    const newItem = await createActionItem({
      meetingId,
      title,
      description,
      assignedTo,
      dueDate,
      priority,
      status,
      transcript,
      completedAt: null,
    });

    res.status(201).json({
      success: true,
      data: newItem,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to create action item",
      detail: err.message,
    });
  }
});

// PATCH /api/action-items/:id - Update action item
router.patch("/:id", async (req, res) => {
  try {
    const updates = req.body;
    const updatedItem = await updateActionItem(req.params.id, updates);

    if (!updatedItem) {
      return res.status(404).json({
        success: false,
        error: "Action item not found",
      });
    }

    res.json({
      success: true,
      data: updatedItem,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to update action item",
      detail: err.message,
    });
  }
});

// DELETE /api/action-items/:id - Delete action item
router.delete("/:id", async (req, res) => {
  try {
    const deleted = await deleteActionItem(req.params.id);

    if (!deleted) {
      return res.status(404).json({
        success: false,
        error: "Action item not found",
      });
    }

    res.json({
      success: true,
      message: "Action item deleted successfully",
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      error: "Failed to delete action item",
      detail: err.message,
    });
  }
});

module.exports = router;
