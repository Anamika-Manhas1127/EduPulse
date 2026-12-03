const assert = require('node:assert/strict');
const test = require('node:test');
const {
  login,
  readPersistedStore,
  removeTestData,
  request,
  uniqueId,
} = require('./helpers');

test('registration, authentication, and account persistence', async () => {
  const id = uniqueId();
  const email = `runtime-${id}@example.test`;
  const password = 'RuntimeTest@123';

  try {
    const unauthenticated = await request('/auth/me');
    assert.equal(unauthenticated.status, 401);

    const invalidLogin = await login(email, 'incorrect-password');
    assert.equal(invalidLogin.status, 401);

    const registration = await request('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Runtime Validation Admin',
        email,
        password,
        confirmPassword: password,
      },
    });
    assert.equal(registration.status, 201);
    assert.equal(registration.data.dbStatus.mode, 'demo');
    assert.equal(registration.data.user.email, email);
    assert.equal(Object.hasOwn(registration.data.user, 'password'), false);

    const duplicate = await request('/auth/register', {
      method: 'POST',
      body: {
        fullName: 'Runtime Validation Admin',
        email,
        password,
        confirmPassword: password,
      },
    });
    assert.equal(duplicate.status, 409);

    const persistedUser = readPersistedStore().users.find((user) => user.email === email);
    assert.ok(persistedUser);
    assert.notEqual(persistedUser.password, password);

    const authenticated = await login(email, password);
    assert.equal(authenticated.status, 200);
    const me = await request('/auth/me', { token: authenticated.data.token });
    assert.equal(me.status, 200);
    assert.equal(me.data.user.email, email);
  } finally {
    removeTestData({ email });
  }
});
