const assert = require('node:assert/strict');
const test = require('node:test');
const {
  login,
  readPersistedStore,
  request,
} = require('./helpers');

test('dashboard analytics and profile/password settings persist and restore', async () => {
  const credentials = await login();
  assert.equal(credentials.status, 200);
  const token = credentials.data.token;
  const original = credentials.data.user;
  const originalPassword = 'Admin@123';
  const changedPassword = 'RuntimeChanged@123';
  let passwordChanged = false;

  try {
    const unauthorizedStats = await request('/dashboard/stats');
    assert.equal(unauthorizedStats.status, 401);

    const stats = await request('/dashboard/stats', { token });
    assert.equal(stats.status, 200);
    assert.equal(stats.data.dbStatus.mode, 'demo');
    assert.equal(stats.data.totalStudents, readPersistedStore().students.length);
    assert.equal(stats.data.departmentDistribution.length, 6);
    assert.equal(stats.data.yearDistribution.length, 4);
    assert.equal(stats.data.recentStudents.length, Math.min(5, stats.data.totalStudents));

    const badCurrentPassword = await request('/auth/profile', {
      method: 'PUT',
      token,
      body: {
        currentPassword: 'wrong-password',
        newPassword: changedPassword,
      },
    });
    assert.equal(badCurrentPassword.status, 401);

    const changedProfile = await request('/auth/profile', {
      method: 'PUT',
      token,
      body: {
        fullName: 'Runtime Profile Check',
        department: 'Runtime Validation Department',
      },
    });
    assert.equal(changedProfile.status, 200);

    const changedPasswordResponse = await request('/auth/profile', {
      method: 'PUT',
      token,
      body: {
        currentPassword: originalPassword,
        newPassword: changedPassword,
      },
    });
    assert.equal(changedPasswordResponse.status, 200);
    passwordChanged = true;

    const profile = await request('/auth/me', { token });
    assert.equal(profile.data.user.fullName, 'Runtime Profile Check');
    assert.equal(profile.data.user.department, 'Runtime Validation Department');
    const savedProfile = readPersistedStore().users.find((user) => user.email === original.email);
    assert.equal(savedProfile.fullName, 'Runtime Profile Check');

    assert.equal((await login(original.email, originalPassword)).status, 401);
    assert.equal((await login(original.email, changedPassword)).status, 200);
  } finally {
    if (passwordChanged) {
      const restorePassword = await request('/auth/profile', {
        method: 'PUT',
        token,
        body: {
          currentPassword: changedPassword,
          newPassword: originalPassword,
        },
      });
      assert.equal(restorePassword.status, 200);
    }

    const restoreProfile = await request('/auth/profile', {
      method: 'PUT',
      token,
      body: {
        fullName: original.fullName,
        department: original.department,
      },
    });
    assert.equal(restoreProfile.status, 200);
  }
});
