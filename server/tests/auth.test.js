const assert = require('node:assert/strict');
const test = require('node:test');
const User = require('../src/models/User');
const { getAuthConfig } = require('../src/config/auth');
const { registrationRules, validateRequest } = require('../src/validators/authValidators');

test('requires a strong JWT secret and bounded expiry', () => {
  const oldSecret = process.env.JWT_SECRET;
  const oldExpiry = process.env.JWT_EXPIRES_IN_SECONDS;
  try {
    delete process.env.JWT_SECRET;
    assert.throws(getAuthConfig, /JWT_SECRET/);
    process.env.JWT_SECRET = 'a'.repeat(32);
    process.env.JWT_EXPIRES_IN_SECONDS = '30';
    assert.throws(getAuthConfig, /JWT_EXPIRES_IN_SECONDS/);
  } finally {
    if (oldSecret === undefined) delete process.env.JWT_SECRET;
    else process.env.JWT_SECRET = oldSecret;
    if (oldExpiry === undefined) delete process.env.JWT_EXPIRES_IN_SECONDS;
    else process.env.JWT_EXPIRES_IN_SECONDS = oldExpiry;
  }
});

test('password hash is excluded from user query selection and serialization', () => {
  const user = new User({
    name: 'Test User',
    email: 'test@example.com',
    passwordHash: 'secret-hash',
  });
  assert.equal(User.schema.path('passwordHash').options.select, false);
  assert.equal(JSON.stringify(user).includes('secret-hash'), false);
});

test('registration rejects malformed email and weak password', async () => {
  const req = { body: { name: 'Test', email: 'invalid', password: 'short' } };
  for (const rule of registrationRules) await rule.run(req);
  let error;
  validateRequest(req, {}, (value) => { error = value; });
  assert.equal(error.status, 422);
  assert.ok(error.details.some(({ field }) => field === 'email'));
  assert.ok(error.details.some(({ field }) => field === 'password'));
});
