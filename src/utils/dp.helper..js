// src/utils/db.helper.js
const fs = require("fs").promises;
const path = require("path");

const DB_PATH = path.join(__dirname, "../../data/db.json");

// Initialize DB if not exists
async function initDB() {
  try {
    await fs.access(DB_PATH);
  } catch {
    const initialData = {
      actionItems: [],
      meetings: [],
    };
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    await fs.writeFile(DB_PATH, JSON.stringify(initialData, null, 2));
  }
}

// Read DB
async function readDB() {
  await initDB();
  const data = await fs.readFile(DB_PATH, "utf8");
  return JSON.parse(data);
}

// Write DB
async function writeDB(data) {
  await fs.writeFile(DB_PATH, JSON.stringify(data, null, 2));
}

// Get all action items
async function getAllActionItems(filters = {}) {
  const db = await readDB();
  let items = db.actionItems;

  if (filters.status) {
    items = items.filter((item) => item.status === filters.status);
  }
  if (filters.assignedTo) {
    items = items.filter((item) => item.assignedTo === filters.assignedTo);
  }
  if (filters.meetingId) {
    items = items.filter((item) => item.meetingId === filters.meetingId);
  }

  return items;
}

// Get action item by ID
async function getActionItemById(id) {
  const db = await readDB();
  return db.actionItems.find((item) => item.id === id);
}

// Create action item
async function createActionItem(item) {
  const db = await readDB();
  const newItem = {
    ...item,
    id: item.id || require("uuid").v4(),
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  db.actionItems.push(newItem);
  await writeDB(db);
  return newItem;
}

// Update action item
async function updateActionItem(id, updates) {
  const db = await readDB();
  const index = db.actionItems.findIndex((item) => item.id === id);

  if (index === -1) return null;

  db.actionItems[index] = {
    ...db.actionItems[index],
    ...updates,
    updatedAt: new Date().toISOString(),
  };

  if (updates.status === "completed" && !db.actionItems[index].completedAt) {
    db.actionItems[index].completedAt = new Date().toISOString();
  }

  await writeDB(db);
  return db.actionItems[index];
}

// Delete action item
async function deleteActionItem(id) {
  const db = await readDB();
  const index = db.actionItems.findIndex((item) => item.id === id);

  if (index === -1) return false;

  db.actionItems.splice(index, 1);
  await writeDB(db);
  return true;
}

// Meeting CRUD operations
async function createMeeting(meeting) {
  const db = await readDB();
  const newMeeting = {
    ...meeting,
    id: meeting.id || require("uuid").v4(),
    createdAt: new Date().toISOString(),
  };
  db.meetings.push(newMeeting);
  await writeDB(db);
  return newMeeting;
}

async function getMeetingById(id) {
  const db = await readDB();
  return db.meetings.find((m) => m.id === id);
}

async function getAllMeetings() {
  const db = await readDB();
  return db.meetings;
}

module.exports = {
  initDB,
  readDB,
  writeDB,
  getAllActionItems,
  getActionItemById,
  createActionItem,
  updateActionItem,
  deleteActionItem,
  createMeeting,
  getMeetingById,
  getAllMeetings,
};
