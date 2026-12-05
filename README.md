# Azure & Git Secret Expiry Escalation with BMC Helix

Automated SLA-based secret expiry monitor designed around a multi-stage escalation matrix so expiring credentials never cause surprise production outages:

- **T-30 Days:** Initial advance warning sent to secret owner.
- **T-15 Days:** Automatic **BMC Helix** incident (`P3`) created + daily reminder.
- **T-7 Days:** Escalated alerts **3 times per day** (`02:00`, `10:00`, `18:00` UTC) + ticket update.
- **T-2 Days:** **Hourly** notifications on every cron tick.
- **T <= 0 Days (Expired / Unrotated):** Automatic **P1 - Critical** ticket raised/escalated in BMC Helix.

![Architecture & Pipeline Flow](./docs/architecture-pipeline-flow.svg)

## Quick Test
```powershell
node tests/test-escalation.js
./scripts/Invoke-SecretExpiryEscalation.ps1 -ReferenceTimeUtc "2026-12-05T10:00:00Z" -DryRun
```

- [High-Level Design (HLD)](./docs/HLD.md)
- [Low-Level Design (LLD)](./docs/LLD.md)
