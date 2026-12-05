# High-Level Design — Secret Expiry Escalation & BMC Helix

## Architecture
![Architecture & Pipeline Flow](./architecture-pipeline-flow.svg)

```mermaid
flowchart LR
    INV["Secret Inventory (Key Vault / Git / AzDO)"] --> EV["evaluate-escalation.js"]
    EV -->|"30d"| W30["Advance Warning (Teams/Email)"]
    EV -->|"15d"| T15["Auto Helix Ticket (P3)"]
    EV -->|"7d"| W7["3x/Day Notifications (02,10,18 UTC)"]
    EV -->|"2d"| W2["Hourly Notifications"]
    EV -->|"<= 0d"| P1["Raise / Upgrade P1 Ticket in Helix"]
```

## Design Notes
- Running the scheduler on an hourly cron (`0 * * * *`) lets one stateless job drive daily, 3x/day, hourly, and immediate P1 transitions deterministically via UTC hour checks.
- BMC Helix REST integration (`HPD:IncidentInterface_Create`) uses `AR-JWT` token auth injected via CI secret variables.
