const test = require('node:test');
const assert = require('node:assert');
const validate = require('./validate');
test('accepts a good job', () => {
  assert.ok(validate({ type: 'reverse', text: 'hello' }));
});
test('refuses bad jobs', () => {
  assert.ok(!validate({ type: 'hack', text: 'hello' }));
  assert.ok(!validate({ type: 'reverse', text: '' }));
  assert.ok(!validate(undefined));
});
