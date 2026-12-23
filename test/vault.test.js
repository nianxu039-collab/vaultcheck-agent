'use strict';
const assert = require('node:assert');
const { PrivateVault } = require('../src/vault');

let passed = 0;
function check(name, fn) { fn(); passed++; console.log('ok -', name); }

function fresh() {
  const v = new PrivateVault('u1');
  v.store('date_of_birth', '2000-01-01');
  v.store('email_verified', true);
  v.store('annual_income_usd', 5000);
  v.store('has_passport', false);
  return v;
}

check('granted question returns boolean only', () => {
  const v = fresh(); v.grant('a1', ['is_adult']);
  const r = v.ask('a1', 'is_adult');
  assert.strictEqual(r.answer, true);
  assert.ok(!JSON.stringify(r).includes('2000'));
});
check('ungranted question is denied', () => {
  const v = fresh(); v.grant('a1', ['is_adult']);
  assert.strictEqual(v.ask('a1', 'income_above_threshold').answer, null);
});
check('unknown agent is denied', () => {
  const v = fresh();
  assert.strictEqual(v.ask('nobody', 'is_adult').error, 'not_delegated');
});
check('income threshold evaluates inside vault', () => {
  const v = fresh(); v.grant('a1', ['income_above_threshold']);
  assert.strictEqual(v.ask('a1', 'income_above_threshold').answer, false);
});
check('revocation takes effect immediately', () => {
  const v = fresh(); v.grant('a1', ['has_verified_email']);
  assert.strictEqual(v.ask('a1', 'has_verified_email').answer, true);
  v.revoke('a1');
  assert.strictEqual(v.ask('a1', 'has_verified_email').answer, null);
});
check('audit log records grant, ask, denial, revoke', () => {
  const v = fresh(); v.grant('a1', ['is_adult']);
  v.ask('a1', 'is_adult'); v.ask('a1', 'has_passport'); v.revoke('a1');
  const actions = v.auditLog().map((e) => e.action);
  assert.deepStrictEqual(actions, ['grant', 'ask', 'denied', 'revoke']);
});
check('minor is not adult', () => {
  const v = new PrivateVault('u2');
  v.store('date_of_birth', new Date(Date.now() - 10 * 365.25 * 864e5).toISOString());
  v.grant('a1', ['is_adult']);
  assert.strictEqual(v.ask('a1', 'is_adult').answer, false);
});

console.log(`\n${passed}/7 tests passed`);
