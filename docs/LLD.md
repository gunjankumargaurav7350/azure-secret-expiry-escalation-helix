# Low-Level Design — Secret Expiry Escalation & BMC Helix

| File | Responsibility |
| :--- | :--- |
| `scripts/evaluate-escalation.js` | Pure date/hour SLA classifier (`classifyEscalation`, `evaluateSecrets`) |
| `scripts/Invoke-SecretExpiryEscalation.ps1` | Dispatches Teams cards & BMC Helix REST tickets; supports `-DryRun` |
| `config/secrets-sample.json` | Sample inventory covering 30d, 15d, 7d, 2d, and expired states |
| `tests/test-escalation.js` | Unit tests validating every threshold and UTC hour window |

```mermaid
sequenceDiagram
    autonumber
    participant CRON as Hourly CI Cron
    participant PS as Invoke-SecretExpiryEscalation.ps1
    participant JS as evaluate-escalation.js
    participant HX as BMC Helix REST API
    CRON->>PS: Trigger hourly sweep
    PS->>JS: Evaluate secret expiry timestamps
    JS-->>PS: Tier, notify flag, helixAction, priority
    opt helixAction in [CREATE_INCIDENT_P3, CREATE_OR_UPGRADE_P1]
        PS->>HX: POST /api/arsys/v1/entry/HPD:IncidentInterface_Create
    end
```
