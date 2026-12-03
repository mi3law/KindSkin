# Switch on KindSkin Premium payments (MyFatoorah: KNET, Visa/Mastercard, Apple Pay).
#
# Before you run this:
#   1. Make a MyFatoorah account (myfatoorah.com). For practice, use their free test account first.
#   2. In MyFatoorah: Integration Settings -> API Key -> copy the key.
#
# Then run it from the KindSkin folder in PowerShell:
#   Test payments (no real money):  powershell -ExecutionPolicy Bypass -File set-payment-key.ps1 -Project kindskin-uas-2026
#   Real payments (Kuwait):         powershell -ExecutionPolicy Bypass -File set-payment-key.ps1 -Project kindskin-uas-2026 -Live
#
# It asks you to paste the key (nothing shows on screen while you paste), keeps it in
# Google Secret Manager (a locked safe for passwords), and tells the server where to find it.
# The key never goes into the code or onto GitHub. Run it again any time to change the key.

param(
  [Parameter(Mandatory = $true)][string]$Project,
  [string]$Region = 'me-central1',
  [string]$Service = 'kindskin',
  [switch]$Live                     # use the real Kuwait payment system instead of the test one
)

Set-Location $PSScriptRoot
function Run {
  & gcloud @args
  if ($LASTEXITCODE -ne 0) { Write-Host "Stopped: 'gcloud $($args[0..2] -join ' ')' failed." -ForegroundColor Red; exit 1 }
}
$env:CLOUDSDK_CORE_PROJECT = $Project
$secret = 'myfatoorah-token'
$sa = "kindskin-server@$Project.iam.gserviceaccount.com"
$base = if ($Live) { 'https://api.myfatoorah.com' } else { 'https://apitest.myfatoorah.com' }

$secure = Read-Host -AsSecureString 'Paste your MyFatoorah API key, then press Enter'
$key = [Runtime.InteropServices.Marshal]::PtrToStringBSTR([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
if ($key.Trim().Length -lt 20) { Write-Host 'That key looks too short. Nothing was changed.' -ForegroundColor Red; exit 1 }

Write-Host "`n== Saving the key in Secret Manager" -ForegroundColor Cyan
Run services enable secretmanager.googleapis.com
$tmp = New-TemporaryFile
try {
  [IO.File]::WriteAllText($tmp.FullName, $key.Trim())   # no extra line break at the end
  $null = & gcloud secrets describe $secret 2>$null
  if ($LASTEXITCODE -ne 0) { Run secrets create $secret --replication-policy=automatic --data-file=$tmp }
  else { Run secrets versions add $secret --data-file=$tmp }
} finally { Remove-Item $tmp -Force; $key = $null }

Write-Host "`n== Letting the KindSkin server read it" -ForegroundColor Cyan
Run secrets add-iam-policy-binding $secret --member="serviceAccount:$sa" --role=roles/secretmanager.secretAccessor --condition=None --quiet --format=none

Write-Host "`n== Restarting the server with payments on ($(if ($Live) { 'REAL payments' } else { 'test payments' }))" -ForegroundColor Cyan
Run run services update $Service --region $Region --update-secrets "MYFATOORAH_TOKEN=${secret}:latest" --update-env-vars "MYFATOORAH_BASE=$base" --quiet

Write-Host "`nPayments are on. Open KindSkin, tap Premium and try it." -ForegroundColor Green
