<#
.SYNOPSIS
    Runs tiered secret expiry checks (30d/15d/7d/2d/P1) and raises/escalates BMC Helix incidents.
#>
[CmdletBinding()]
param(
    [string]$InventoryFile = "./config/secrets-sample.json",
    [string]$ReferenceTimeUtc = (Get-Date).ToUniversalTime().ToString("o"),
    [string]$HelixApiUrl = $env:HELIX_API_URL,
    [string]$HelixToken = $env:HELIX_API_TOKEN,
    [string]$TeamsWebhookUrl = $env:TEAMS_WEBHOOK_URL,
    [switch]$DryRun
)

Set-StrictMode -Version Latest
$ErrorActionPreference = "Stop"

$results = node "$PSScriptRoot/evaluate-escalation.js" "$InventoryFile" "$ReferenceTimeUtc" | ConvertFrom-Json
foreach ($item in $results) {
    if ($item.tier -eq "HEALTHY") { continue }
    Write-Host "[$($item.tier)] $($item.name) ($($item.daysRemaining)d left) | Notify=$($item.notify) | Helix=$($item.helixAction)"

    if ($DryRun) { continue }

    if ($item.notify -and $TeamsWebhookUrl) {
        $card = @{ text = "[$($item.tier)] Secret **$($item.name)** expires in $($item.daysRemaining) day(s). Owner: $($item.owner). Helix: $($item.helixAction)" } | ConvertTo-Json
        Invoke-RestMethod -Uri $TeamsWebhookUrl -Method Post -Body $card -ContentType "application/json" | Out-Null
    }

    if ($item.helixAction -in @("CREATE_INCIDENT_P3", "CREATE_OR_UPGRADE_P1") -and $HelixApiUrl -and $HelixToken) {
        $payload = @{
            values = @{
                Summary     = "[$($item.priority)] Secret '$($item.name)' expiring in $($item.daysRemaining) day(s)"
                Description = "Source: $($item.source) | Owner: $($item.owner) | Expiry: $($item.expiresAt)"
                Urgency     = if ($item.priority -like "P1*") { "1-Critical" } else { "3-Medium" }
                Impact      = if ($item.priority -like "P1*") { "1-Extensive/Widespread" } else { "3-Moderate/Limited" }
            }
        } | ConvertTo-Json -Depth 4
        $hdr = @{ Authorization = "AR-JWT $HelixToken"; "Content-Type" = "application/json" }
        Invoke-RestMethod -Uri "$HelixApiUrl/api/arsys/v1/entry/HPD:IncidentInterface_Create" -Method Post -Headers $hdr -Body $payload | Out-Null
    }
}
