# Azure & Git Secret Expiry Escalation with BMC Helix

Automated SLA-based secret expiry monitor built around a multi-stage escalation matrix so expiring credentials never cause unexpected production outages:

- **T-30 Days:** Initial advance warning sent to secret owner.
- **T-15 Days:** Automatic **BMC Helix** incident (`P3`) created + daily reminder.
- **T-7 Days:** Escalated alerts **3 times per day** (`02:00`, `10:00`, `18:00` UTC) + ticket update.
- **T-2 Days:** **Hourly** notifications on every cron tick.
- **T <= 0 Days (Expired / Unrotated):** Automatic **P1 - Critical** ticket raised/escalated in BMC Helix.

## Repository Layout

```text
.
├── .github/workflows/secret-expiry.yml
├── azure-pipelines.yml
├── config/
│   └── secrets-sample.json
├── docs/
│   ├── HLD.md
│   ├── LLD.md
│   └── architecture-pipeline-flow.svg
├── scripts/
│   ├── Invoke-SecretExpiryEscalation.ps1
│   └── evaluate-escalation.js
└── tests/
    └── test-escalation.js
```

![Architecture & Pipeline Flow](./docs/architecture-pipeline-flow.svg)

## Prerequisites

- **Node.js** `20+`
- **PowerShell** `7+` (or Windows PowerShell `5.1`)
- For live runs only: **BMC Helix REST API** endpoint & bearer token + **Microsoft Teams** incoming webhook URL

## Step-by-Step Execution Guide

1. **Clone the repository**
   ```bash
   git clone https://github.com/gunjankumargaurav7350/azure-secret-expiry-escalation-helix.git
   cd azure-secret-expiry-escalation-helix
   ```

2. **Verify script syntax**
   ```powershell
   node --check scripts/evaluate-escalation.js
   node --check tests/test-escalation.js
   ```

3. **Run unit tests for the SLA tier calculator**
   ```bash
   node tests/test-escalation.js
   ```

4. **Inspect or edit the secret inventory JSON**
   Review [config/secrets-sample.json](./config/secrets-sample.json) and add real service principal, PAT, or TLS secret expiry timestamps (`expiresAt` in ISO-8601 UTC).
   To evaluate the JSON directly via Node.js:
   ```bash
   node scripts/evaluate-escalation.js config/secrets-sample.json 2026-12-05T10:00:00Z
   ```

5. **Run end-to-end orchestration in Dry-Run mode (no external tickets or alerts)**
   ```powershell
   ./scripts/Invoke-SecretExpiryEscalation.ps1 -InventoryFile "./config/secrets-sample.json" -ReferenceTimeUtc "2026-12-05T10:00:00Z" -DryRun
   ```

6. **Configure environment variables for Live execution**
   ```powershell
   $env:HELIX_API_URL     = "https://helix.company.com/api/arsys/v1/entry/HPD:IncidentInterface_Create"
   $env:HELIX_API_TOKEN   = "<bmc-helix-jwt-token>"
   $env:TEAMS_WEBHOOK_URL = "https://outlook.office.com/webhook/..."
   ```

7. **Execute Live**
   ```powershell
   ./scripts/Invoke-SecretExpiryEscalation.ps1 -InventoryFile "./config/secrets-sample.json"
   ```

8. **Schedule via CI/CD**
   - **GitHub Actions:** Configure `HELIX_API_URL`, `HELIX_API_TOKEN`, and `TEAMS_WEBHOOK_URL` under repository **Secrets and variables -> Actions**; [secret-expiry.yml](./.github/workflows/secret-expiry.yml) runs on push/PR and scheduled hourly ticks.
   - **Azure DevOps:** Import [azure-pipelines.yml](./azure-pipelines.yml) and link the same variables in a pipeline Variable Group.

## Design Docs
- [High-Level Design (HLD)](./docs/HLD.md)
- [Low-Level Design (LLD)](./docs/LLD.md)
