const assert = require('node:assert/strict');
const test = require('node:test');
const { request } = require('./helpers');

test('allows the deployed Vercel frontend and rejects unknown browser origins', async () => {
  const allowedOrigin = 'https://edu-pulse-dun.vercel.app';
  const allowedResponse = await request('/health', { origin: allowedOrigin });

  assert.equal(allowedResponse.status, 200);
  assert.equal(allowedResponse.allowOrigin, allowedOrigin);
  assert.equal(allowedResponse.allowCredentials, 'true');

  const preflightResponse = await request('/students', {
    method: 'OPTIONS',
    origin: allowedOrigin,
    requestHeaders: {
      'Access-Control-Request-Method': 'POST',
      'Access-Control-Request-Headers': 'authorization,content-type',
    },
  });

  assert.equal(preflightResponse.status, 204);
  assert.equal(preflightResponse.allowOrigin, allowedOrigin);
  assert.match(preflightResponse.allowMethods, /POST/);
  assert.match(preflightResponse.allowHeaders, /authorization/i);
  assert.match(preflightResponse.allowHeaders, /content-type/i);

  const rejectedResponse = await request('/health', {
    origin: 'https://untrusted.example',
  });

  assert.equal(rejectedResponse.status, 500);
  assert.equal(rejectedResponse.allowOrigin, null);
});
