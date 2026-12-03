import assert from 'node:assert/strict';
import test from 'node:test';
import { exportStudentsToCSV } from '../../src/utils/constants.js';

test('CSV export generates escaped content and triggers a download', async () => {
  const originalDocument = globalThis.document;
  const originalCreateObjectURL = URL.createObjectURL;
  const originalRevokeObjectURL = URL.revokeObjectURL;
  let blob;
  let appendedAnchor;
  let removedAnchor;
  let revokedUrl;
  let clickCount = 0;
  let downloadName;

  try {
    URL.createObjectURL = (value) => {
      blob = value;
      return 'blob:runtime-validation';
    };
    URL.revokeObjectURL = (value) => {
      revokedUrl = value;
    };
    globalThis.document = {
      createElement(tagName) {
        assert.equal(tagName, 'a');
        return {
          setAttribute(name, value) {
            if (name === 'download') downloadName = value;
          },
          click() {
            clickCount += 1;
          },
        };
      },
      body: {
        appendChild(anchor) {
          appendedAnchor = anchor;
        },
        removeChild(anchor) {
          removedAnchor = anchor;
        },
      },
    };

    exportStudentsToCSV([
      {
        name: 'Student "A"',
        registerNumber: 'TEST-001',
        email: 'student@example.test',
        phone: '9876501234',
        department: 'Computer Science and Engineering',
        year: 'First Year',
        createdAt: '2026-12-03T00:00:00.000Z',
      },
    ]);

    const csv = await blob.text();
    assert.match(csv, /^Name,Register Number,Email,Phone,Department,Year of Study,Added On/);
    assert.match(csv, /"Student ""A""","TEST-001","student@example\.test"/);
    assert.match(downloadName, /^edupulse_students_\d{4}-\d{2}-\d{2}\.csv$/);
    assert.equal(clickCount, 1);
    assert.equal(appendedAnchor, removedAnchor);
    assert.equal(revokedUrl, 'blob:runtime-validation');
  } finally {
    if (originalDocument === undefined) {
      delete globalThis.document;
    } else {
      globalThis.document = originalDocument;
    }
    URL.createObjectURL = originalCreateObjectURL;
    URL.revokeObjectURL = originalRevokeObjectURL;
  }
});
