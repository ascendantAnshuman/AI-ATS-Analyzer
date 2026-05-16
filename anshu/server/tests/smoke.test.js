const test = require('node:test');
const assert = require('node:assert/strict');
const { generateToken } = require('../utils/token');

test('generateToken returns string', () => {
  process.env.JWT_SECRET = 'test_secret';
  const token = generateToken('507f1f77bcf86cd799439011');
  assert.equal(typeof token, 'string');
  assert.ok(token.length > 10);
});
