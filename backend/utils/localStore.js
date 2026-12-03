const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const DATA_DIR = path.join(__dirname, '..', 'data');
const DATA_FILE = path.join(DATA_DIR, 'db.json');

const DEFAULT_DB = {
  users: [],
  students: [],
  meta: {
    seeded: false,
    updatedAt: null,
  },
};

function ensureDataFile() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    fs.writeFileSync(DATA_FILE, JSON.stringify(DEFAULT_DB, null, 2), 'utf-8');
  }
}

function readStore() {
  ensureDataFile();
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    if (!raw.trim()) {
      return structuredClone(DEFAULT_DB);
    }
    const parsed = JSON.parse(raw);
    return {
      users: Array.isArray(parsed.users) ? parsed.users : [],
      students: Array.isArray(parsed.students) ? parsed.students : [],
      meta: parsed.meta && typeof parsed.meta === 'object' ? parsed.meta : { seeded: false },
    };
  } catch (err) {
    console.error('[LocalStore] Failed to parse db.json, resetting to empty structure:', err.message);
    return structuredClone(DEFAULT_DB);
  }
}

function writeStore(data) {
  ensureDataFile();
  const payload = {
    ...data,
    meta: {
      ...(data.meta || {}),
      updatedAt: new Date().toISOString(),
    },
  };
  const tempFile = `${DATA_FILE}.tmp`;
  fs.writeFileSync(tempFile, JSON.stringify(payload, null, 2), 'utf-8');
  fs.renameSync(tempFile, DATA_FILE);
}

function generateId() {
  return crypto.randomBytes(12).toString('hex');
}

module.exports = {
  DATA_FILE,
  readStore,
  writeStore,
  generateId,
};
