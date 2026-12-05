const assert = require('assert');
const { classifyEscalation } = require('../scripts/evaluate-escalation');

assert.strictEqual(classifyEscalation(30, 9).tier, 'T_MINUS_30D');
assert.strictEqual(classifyEscalation(30, 9).notify, true);
assert.strictEqual(classifyEscalation(15, 9).helixAction, 'CREATE_INCIDENT_P3');
assert.strictEqual(classifyEscalation(7, 10).notify, true);
assert.strictEqual(classifyEscalation(7, 11).notify, false);
assert.strictEqual(classifyEscalation(2, 15).cadence, 'Every hour');
assert.strictEqual(classifyEscalation(0, 15).helixAction, 'CREATE_OR_UPGRADE_P1');
assert.strictEqual(classifyEscalation(-1, 15).priority, 'P1 - Critical');
console.log('[PASS] Secret expiry escalation matrix (30d/15d/7d/2d/P1) verified.');
