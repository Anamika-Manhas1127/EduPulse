const assert = require('node:assert/strict');
const test = require('node:test');
const {
  login,
  readPersistedStore,
  removeTestData,
  request,
  uniqueId,
} = require('./helpers');

test('student search, filters, pagination, CRUD, and JSON persistence', async () => {
  const credentials = await login();
  assert.equal(credentials.status, 200);
  const token = credentials.data.token;

  const unauthenticated = await request('/students');
  assert.equal(unauthenticated.status, 401);

  const id = uniqueId();
  const registerNumber = `RT${id.replace(/-/g, '').slice(-10)}`.toUpperCase();
  let studentId;

  try {
    const initialList = await request('/students?page=1&limit=3', { token });
    assert.equal(initialList.status, 200);
    assert.equal(initialList.data.students.length, 3);
    assert.ok(initialList.data.pagination.total >= 12);
    assert.ok(initialList.data.pagination.totalPages > 1);

    const filteredList = await request(
      '/students?search=Aarav&department=Computer%20Science%20and%20Engineering&year=Second%20Year',
      { token }
    );
    assert.equal(filteredList.status, 200);
    assert.deepEqual(filteredList.data.students.map((student) => student.name), ['Aarav Kulkarni']);

    const created = await request('/students', {
      method: 'POST',
      token,
      body: {
        name: `Runtime Student ${id}`,
        email: `student-${id}@example.test`,
        phone: '9876501234',
        department: 'Computer Science and Engineering',
        registerNumber,
        year: 'First Year',
      },
    });
    assert.equal(created.status, 201);
    studentId = created.data.student._id;
    assert.equal(created.data.student.registerNumber, registerNumber);

    const persistedStudent = readPersistedStore().students.find(
      (student) => student.registerNumber === registerNumber
    );
    assert.ok(persistedStudent);

    const detail = await request(`/students/${studentId}`, { token });
    assert.equal(detail.status, 200);
    assert.equal(detail.data.student.email, `student-${id}@example.test`);

    const updated = await request(`/students/${studentId}`, {
      method: 'PUT',
      token,
      body: {
        name: `Updated Runtime Student ${id}`,
        email: `updated-${id}@example.test`,
        phone: '9876504321',
        department: 'Information Science and Engineering',
        registerNumber: registerNumber.toLowerCase(),
        year: 'Second Year',
      },
    });
    assert.equal(updated.status, 200);
    assert.equal(updated.data.student.registerNumber, registerNumber);
    assert.equal(updated.data.student.year, 'Second Year');

    const duplicate = await request(`/students/${studentId}`, {
      method: 'PUT',
      token,
      body: {
        ...updated.data.student,
        registerNumber: '1EP23CS001',
      },
    });
    assert.equal(duplicate.status, 409);

    const searchResult = await request(`/students?search=${encodeURIComponent(id)}`, { token });
    assert.equal(searchResult.data.students.length, 1);
    assert.equal(searchResult.data.students[0]._id, studentId);

    const deleted = await request(`/students/${studentId}`, { method: 'DELETE', token });
    assert.equal(deleted.status, 200);
    assert.equal((await request(`/students/${studentId}`, { token })).status, 404);
    assert.equal(
      readPersistedStore().students.some((student) => student.registerNumber === registerNumber),
      false
    );
  } finally {
    if (studentId) {
      const current = await request(`/students/${studentId}`, { token });
      if (current.status === 200) {
        await request(`/students/${studentId}`, { method: 'DELETE', token });
      }
    }
    removeTestData({ registerNumber });
  }
});
