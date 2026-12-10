# One-time setup: let GitHub put KindSkin online by itself (automatic deploys).
#
# After this, every push to the main branch on GitHub deploys the site.
# The steps GitHub follows are in .github/workflows/deploy.yml.
#
# Run it once from the KindSkin folder in PowerShell:
#   powershell -ExecutionPolicy Bypass -File setup-auto-deploy.ps1
#
# How it works, with no password saved anywhere: GitHub shows Google a signed
# "ID card" that says "I am the mi3law/KindSkin repo, main branch". Google checks
# the card and lets it use a robot account (github-deployer) that can ONLY deploy.
# Safe to run again.

param(
  [string]$Project = 'kindskin-uas-2026',
  [string]$Repo = 'mi3law/KindSkin',   # GitHub owner/name
  [string]$Branch = 'main'
)

Set-Location $PSScriptRoot
function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Run {
  & gcloud @args
  if ($LASTEXITCODE -ne 0) { Write-Host "Stopped: 'gcloud $($args[0..3] -join ' ')' failed." -ForegroundColor Red; exit 1 }
}
function Grant($role) {
  # Google sometimes says "concurrent policy changes" if permissions change too fast: wait and try again.
  foreach ($try in 1..4) {
    & gcloud projects add-iam-policy-binding $Project --member="serviceAccount:$deployer" --role=$role --condition=None --quiet --format=none
    if ($LASTEXITCODE -eq 0) { return }
    Write-Host "Busy, trying again in $($try * 5) seconds..." -ForegroundColor Yellow
    Start-Sleep -Seconds ($try * 5)
  }
  Write-Host "Stopped: couldn't give github-deployer the role $role." -ForegroundColor Red; exit 1
}

$env:CLOUDSDK_CORE_PROJECT = $Project   # only for this script
$number = & gcloud projects describe $Project --format='value(projectNumber)'
if (-not $number) { Write-Host "Stopped: can't open project $Project. Run 'gcloud auth login' first." -ForegroundColor Red; exit 1 }
$deployer = "github-deployer@$Project.iam.gserviceaccount.com"
$server   = "kindskin-server@$Project.iam.gserviceaccount.com"
$builder  = "$number-compute@developer.gserviceaccount.com"

Step "1/4 Switching on the Google services for GitHub log-in"
Run services enable iam.googleapis.com iamcredentials.googleapis.com sts.googleapis.com

Step '2/4 Robot account that GitHub will use (github-deployer)'
$null = & gcloud iam service-accounts describe $deployer 2>$null
if ($LASTEXITCODE -ne 0) {
  Run iam service-accounts create github-deployer --display-name='GitHub auto-deploy'
  Start-Sleep -Seconds 10   # give Google a moment to finish creating it
} else { Write-Host 'Already set up.' }
Grant roles/run.sourceDeveloper                 # upload code, build it, update the Cloud Run server
Grant roles/serviceusage.serviceUsageConsumer   # use the project's switched-on services
Grant roles/logging.viewer                      # read build logs if something goes wrong
# Allowed to start the server as kindskin-server, and to build with Google's builder robot
foreach ($sa in @($server, $builder)) {
  Run iam service-accounts add-iam-policy-binding $sa --member="serviceAccount:$deployer" --role=roles/iam.serviceAccountUser --quiet --format=none
}

Step '3/4 Teaching Google to trust GitHub ID cards'
$null = & gcloud iam workload-identity-pools describe github --location=global 2>$null
if ($LASTEXITCODE -ne 0) {
  Run iam workload-identity-pools create github --location=global --display-name='GitHub'
}
# The ID card must say: this repo AND this branch. Anything else is turned away at the door.
$trust = @(
  '--location=global', '--workload-identity-pool=github',
  "--attribute-mapping=google.subject=assertion.sub,attribute.repository=assertion.repository,attribute.ref=assertion.ref",
  "--attribute-condition=assertion.repository=='$Repo' && assertion.ref=='refs/heads/$Branch'"
)
$null = & gcloud iam workload-identity-pools providers describe kindskin-repo --location=global --workload-identity-pool=github 2>$null
if ($LASTEXITCODE -ne 0) {
  Run iam workload-identity-pools providers create-oidc kindskin-repo @trust `
    --display-name='KindSkin repo' --issuer-uri='https://token.actions.githubusercontent.com'
} else {
  Run iam workload-identity-pools providers update-oidc kindskin-repo @trust
}

Step "4/4 Only $Repo, $Branch branch, may use the robot account"
$principal = "principalSet://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/github/attribute.repository/$Repo"
Run iam service-accounts add-iam-policy-binding $deployer --member=$principal --role=roles/iam.workloadIdentityUser --quiet --format=none
# Remove the old rule from the first version of this script (it never matched GitHub's ID cards)
$old = "principal://iam.googleapis.com/projects/$number/locations/global/workloadIdentityPools/github/subject/repo:${Repo}:ref:refs/heads/$Branch"
$null = & gcloud iam service-accounts remove-iam-policy-binding $deployer --member=$old --role=roles/iam.workloadIdentityUser --quiet --format=none 2>$null

Write-Host "`nDone! Push to $Branch and watch it deploy: https://github.com/$Repo/actions" -ForegroundColor Green
