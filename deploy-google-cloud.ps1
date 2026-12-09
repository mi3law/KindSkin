# Put KindSkin online with Google Cloud (Cloud Run + Firestore).
#
# Run it from the KindSkin folder in PowerShell:
#   powershell -ExecutionPolicy Bypass -File deploy-google-cloud.ps1 -Project YOUR-PROJECT-ID
#
# The first run sets everything up (takes about 5 minutes). Every run after
# that just uploads your newest website and server code. Safe to run again.
# Full guide: docs/INTEGRATION.md -> "Put KindSkin online with Google Cloud".

param(
  [Parameter(Mandatory = $true)][string]$Project,   # your Google Cloud project ID
  [string]$Region = 'me-central1',                  # Doha, the closest region to Kuwait
  [string]$Service = 'kindskin'                     # the server's name in Cloud Run
)

Set-Location $PSScriptRoot
function Step($text) { Write-Host "`n== $text" -ForegroundColor Cyan }
function Run {
  & gcloud @args
  if ($LASTEXITCODE -ne 0) { Write-Host "Stopped: 'gcloud $($args -join ' ')' failed." -ForegroundColor Red; exit 1 }
}

Step "1/5 Using project $Project"
$env:CLOUDSDK_CORE_PROJECT = $Project   # only for this script; your usual gcloud project stays the same

Step '2/5 Switching on the Google services KindSkin needs'
Run services enable run.googleapis.com firestore.googleapis.com cloudbuild.googleapis.com artifactregistry.googleapis.com

Step '3/5 Database (Firestore)'
$null = & gcloud firestore databases describe --database='(default)' --format='value(name)' 2>$null
if ($LASTEXITCODE -ne 0) {
  Run firestore databases create --location=$Region --type=firestore-native
} else { Write-Host 'Already set up.' }
# Log-ins expire after 60 days; this lets Firestore clean old ones up by itself.
$null = & gcloud firestore fields ttls update expireAt --collection-group=kv_users --enable-ttl --async --quiet 2>$null

Step '4/5 Server identity (only allowed to use the database)'
$sa = "kindskin-server@$Project.iam.gserviceaccount.com"
$null = & gcloud iam service-accounts describe $sa 2>$null
if ($LASTEXITCODE -ne 0) {
  Run iam service-accounts create kindskin-server --display-name='KindSkin server'
  Start-Sleep -Seconds 10   # give Google a moment to finish creating it
}
Run projects add-iam-policy-binding $Project --member="serviceAccount:$sa" --role=roles/datastore.user --condition=None --quiet --format=none
# New projects don't let Google's "builder" robot build anything until it gets the Cloud Run builder role.
$number = & gcloud projects describe $Project --format='value(projectNumber)'
Run projects add-iam-policy-binding $Project --member="serviceAccount:$number-compute@developer.gserviceaccount.com" --role=roles/run.builder --condition=None --quiet --format=none

Step '5/5 Building and uploading the website + server (3-5 minutes)'
Run run deploy $Service --source . --region $Region --service-account $sa --allow-unauthenticated --max-instances 2 --memory 512Mi --cpu-boost --quiet

$url = & gcloud run services describe $Service --region $Region --format='value(status.url)'
Write-Host "`nKindSkin is online: $url" -ForegroundColor Green
