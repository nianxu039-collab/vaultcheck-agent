'use strict';
const { PrivateVault } = require('./vault');

const vault = new PrivateVault('user-001');
// Owner stores private facts once, inside the vault.
vault.store('date_of_birth', '2000-05-01');
vault.store('email_verified', true);
vault.store('annual_income_usd', 24000);
vault.store('has_passport', true);

// Owner delegates two questions to an AI agent — nothing else.
vault.grant('agent-quest', ['is_adult', 'has_verified_email']);

console.log('Agent asks is_adult            ->', vault.ask('agent-quest', 'is_adult'));
console.log('Agent asks has_verified_email  ->', vault.ask('agent-quest', 'has_verified_email'));
console.log('Agent asks income (not granted)->', vault.ask('agent-quest', 'income_above_threshold'));
console.log('Stranger asks is_adult         ->', vault.ask('agent-stranger', 'is_adult'));

vault.revoke('agent-quest');
console.log('After revoke, is_adult         ->', vault.ask('agent-quest', 'is_adult'));
console.log('Audit log entries:', vault.auditLog().length);
console.log('Note: no answer above contains a birth date, income, or any raw value.');
