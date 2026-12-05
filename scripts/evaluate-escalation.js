#!/usr/bin/env node
const fs = require('fs');

function classifyEscalation(daysRemaining, currentHourUtc = 9) {
  if (daysRemaining <= 0) {
    return { tier: 'EXPIRED_OR_BREACH', notify: true, helixAction: 'CREATE_OR_UPGRADE_P1', priority: 'P1 - Critical', cadence: 'Immediate P1 escalation' };
  }
  if (daysRemaining <= 2) {
    return { tier: 'T_MINUS_2D', notify: true, helixAction: 'COMMENT_TICKET', priority: 'P2 - High', cadence: 'Every hour' };
  }
  if (daysRemaining <= 7) {
    const notifyNow = [2, 10, 18].includes(currentHourUtc);
    return { tier: 'T_MINUS_7D', notify: notifyNow, helixAction: 'COMMENT_TICKET', priority: 'P2 - High', cadence: '3 times per day (02, 10, 18 UTC)' };
  }
  if (daysRemaining <= 15) {
    return { tier: 'T_MINUS_15D', notify: currentHourUtc === 9, helixAction: 'CREATE_INCIDENT_P3', priority: 'P3 - Medium', cadence: 'Daily + Auto Helix ticket' };
  }
  if (daysRemaining <= 30) {
    return { tier: 'T_MINUS_30D', notify: currentHourUtc === 9, helixAction: 'NONE', priority: 'Info', cadence: 'Initial 30-day advance warning' };
  }
  return { tier: 'HEALTHY', notify: false, helixAction: 'NONE', priority: 'None', cadence: 'None' };
}

function evaluateSecrets(secrets, nowIso = new Date().toISOString()) {
  const now = new Date(nowIso);
  const hourUtc = now.getUTCHours();
  return secrets.map((s) => {
    const exp = new Date(s.expiresAt);
    const daysRemaining = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    const decision = classifyEscalation(daysRemaining, hourUtc);
    return {
      name: s.name,
      source: s.source,
      owner: s.owner,
      expiresAt: s.expiresAt,
      daysRemaining,
      ...decision
    };
  });
}

if (require.main === module) {
  const file = process.argv[2] || 'config/secrets-sample.json';
  const nowArg = process.argv[3] || new Date().toISOString();
  const data = JSON.parse(fs.readFileSync(file, 'utf8'));
  console.log(JSON.stringify(evaluateSecrets(data, nowArg), null, 2));
}

module.exports = { classifyEscalation, evaluateSecrets };
