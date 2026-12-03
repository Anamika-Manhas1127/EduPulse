const fs = require('node:fs');
const path = require('node:path');
const { readStore, writeStore } = require('../../utils/localStore');

const API_URL = process.env.API_BASE_URL || 'http://127.0.0.1:5000/api';
const STORE_PATH = path.join(__dirname, '..', '..', 'data', 'db.json');

async function request(endpoint, { method = 'GET', token, body, origin, requestHeaders = {} } = {}) {
  const headers = { ...requestHeaders };
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  if (origin) headers.Origin = origin;

  const response = await fetch(`${API_URL}${endpoint}`, {
    method,
    headers,
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  let data;
  try {
    data = await response.json();
  } catch {
    data = null;
  }
  return {
    status: response.status,
    data,
    allowOrigin: response.headers.get('access-control-allow-origin'),
    allowCredentials: response.headers.get('access-control-allow-credentials'),
    allowMethods: response.headers.get('access-control-allow-methods'),
    allowHeaders: response.headers.get('access-control-allow-headers'),
  };
}

async function login(email = 'admin@edupulse.edu', password = 'Admin@123') {
  const response = await request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
  return response;
}

function uniqueId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

function readPersistedStore() {
  return JSON.parse(fs.readFileSync(STORE_PATH, 'utf8'));
}

function removeTestData({ email, registerNumber }) {
  const db = readStore();
  if (email) db.users = db.users.filter((user) => user.email !== email);
  if (registerNumber) {
    db.students = db.students.filter((student) => student.registerNumber !== registerNumber);
  }
  writeStore(db);
}

module.exports = {
  API_URL,
  login,
  readPersistedStore,
  removeTestData,
  request,
  uniqueId,
};
