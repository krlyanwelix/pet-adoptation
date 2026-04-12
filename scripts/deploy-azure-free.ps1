param(
  [string]$ResourceGroup = "rg-pet-adoptation",
  [string]$Location = "southeastasia",
  [string]$PlanName = "asp-pet-adoptation-free",
  [string]$AppName,
  [string]$Runtime = "NODE|22-lts",
  [string]$AppUrl,
  [string]$SupabaseUrl,
  [string]$SupabaseAnonKey,
  [string]$SupabaseServiceRoleKey,
  [string]$SubscriptionId
)

$ErrorActionPreference = "Stop"

function Write-Step([string]$Message) {
  Write-Host ""
  Write-Host "==> $Message" -ForegroundColor Cyan
}

function Require-Value([string]$Value, [string]$Name) {
  if ([string]::IsNullOrWhiteSpace($Value)) {
    throw "Missing required value: $Name"
  }
}

function Read-DotEnvFile([string]$Path) {
  $values = @{}

  if (!(Test-Path $Path)) {
    return $values
  }

  foreach ($line in Get-Content $Path) {
    if ([string]::IsNullOrWhiteSpace($line)) {
      continue
    }

    $trimmed = $line.Trim()
    if ($trimmed.StartsWith("#")) {
      continue
    }

    $separatorIndex = $trimmed.IndexOf("=")
    if ($separatorIndex -lt 1) {
      continue
    }

    $key = $trimmed.Substring(0, $separatorIndex).Trim()
    $value = $trimmed.Substring($separatorIndex + 1).Trim()

    if ($value.StartsWith('"') -and $value.EndsWith('"') -and $value.Length -ge 2) {
      $value = $value.Substring(1, $value.Length - 2)
    }

    $values[$key] = $value
  }

  return $values
}

function Ensure-AzureCliLoggedIn {
  $null = az version | Out-Null

  try {
    $null = az account show | Out-Null
  } catch {
    throw "Azure CLI is not logged in. Run 'az login --use-device-code' first, then rerun this script."
  }
}

function Ensure-Directory([string]$Path) {
  if (!(Test-Path $Path)) {
    New-Item -ItemType Directory -Path $Path | Out-Null
  }
}

function Get-RelativePath([string]$Root, [string]$FullName) {
  $rootUri = New-Object System.Uri(($Root.TrimEnd('\') + '\'))
  $fileUri = New-Object System.Uri($FullName)
  return $rootUri.MakeRelativeUri($fileUri).ToString()
}

function Should-IncludePath([string]$RelativePath) {
  $excludedPrefixes = @(
    ".git/",
    ".vercel/",
    ".azure-cli/",
    ".azure-deploy/",
    "node_modules/",
    "dist/"
  )

  $excludedExact = @(
    ".env"
  )

  foreach ($prefix in $excludedPrefixes) {
    if ($RelativePath.StartsWith($prefix, [System.StringComparison]::OrdinalIgnoreCase)) {
      return $false
    }
  }

  foreach ($exact in $excludedExact) {
    if ($RelativePath.Equals($exact, [System.StringComparison]::OrdinalIgnoreCase)) {
      return $false
    }
  }

  return $true
}

function New-DeploymentZip([string]$ProjectRoot) {
  Add-Type -AssemblyName System.IO.Compression
  Add-Type -AssemblyName System.IO.Compression.FileSystem

  $deployDir = Join-Path $ProjectRoot ".azure-deploy"
  Ensure-Directory $deployDir

  $zipPath = Join-Path $deployDir "backend-appservice.zip"
  if (Test-Path $zipPath) {
    Remove-Item -LiteralPath $zipPath -Force
  }

  $files = Get-ChildItem -Path $ProjectRoot -Recurse -File | Where-Object {
    $relativePath = Get-RelativePath -Root $ProjectRoot -FullName $_.FullName
    Should-IncludePath -RelativePath $relativePath
  }

  $zipFile = [System.IO.File]::Open($zipPath, [System.IO.FileMode]::CreateNew)
  try {
    $archive = New-Object System.IO.Compression.ZipArchive($zipFile, [System.IO.Compression.ZipArchiveMode]::Create, $false)
    try {
      foreach ($file in $files) {
        $relativePath = Get-RelativePath -Root $ProjectRoot -FullName $file.FullName
        $entry = $archive.CreateEntry($relativePath, [System.IO.Compression.CompressionLevel]::Optimal)
        $entryStream = $entry.Open()
        try {
          $inputStream = [System.IO.File]::OpenRead($file.FullName)
          try {
            $inputStream.CopyTo($entryStream)
          } finally {
            $inputStream.Dispose()
          }
        } finally {
          $entryStream.Dispose()
        }
      }
    } finally {
      $archive.Dispose()
    }
  } finally {
    $zipFile.Dispose()
  }

  return $zipPath
}

function Ensure-Plan([string]$ResourceGroupName, [string]$Plan, [string]$AzureLocation) {
  $planExists = $null
  $planExistsExitCode = 1
  try {
    $planExists = az appservice plan show `
      --resource-group $ResourceGroupName `
      --name $Plan `
      --query "name" `
      --output tsv `
      --only-show-errors 2>$null
    $planExistsExitCode = $LASTEXITCODE
  } catch {
    $planExists = $null
    $planExistsExitCode = 1
  }

  if ($planExistsExitCode -ne 0 -or -not $planExists) {
    az appservice plan create `
      --resource-group $ResourceGroupName `
      --name $Plan `
      --location $AzureLocation `
      --sku F1 `
      --is-linux `
      --only-show-errors | Out-Null
  }
}

function Ensure-WebApp([string]$ResourceGroupName, [string]$Plan, [string]$Name, [string]$NodeRuntime) {
  $appExists = $null
  $appExistsExitCode = 1
  try {
    $appExists = az webapp show `
      --resource-group $ResourceGroupName `
      --name $Name `
      --query "name" `
      --output tsv `
      --only-show-errors 2>$null
    $appExistsExitCode = $LASTEXITCODE
  } catch {
    $appExists = $null
    $appExistsExitCode = 1
  }

  if ($appExistsExitCode -ne 0 -or -not $appExists) {
    az webapp create `
      --resource-group $ResourceGroupName `
      --plan $Plan `
      --name $Name `
      --runtime $NodeRuntime `
      --only-show-errors | Out-Null
  }
}

if ([string]::IsNullOrWhiteSpace($AppName)) {
  $AppName = "pet-adopt-api-$([System.Guid]::NewGuid().ToString('N').Substring(0, 6))"
}

$projectRoot = Split-Path -Parent $PSScriptRoot
$dotenv = Read-DotEnvFile -Path (Join-Path $projectRoot ".env")

if ([string]::IsNullOrWhiteSpace($AppUrl) -and $dotenv.ContainsKey("APP_URL")) {
  $AppUrl = $dotenv["APP_URL"]
}
if ([string]::IsNullOrWhiteSpace($SupabaseUrl) -and $dotenv.ContainsKey("SUPABASE_URL")) {
  $SupabaseUrl = $dotenv["SUPABASE_URL"]
}
if ([string]::IsNullOrWhiteSpace($SupabaseAnonKey) -and $dotenv.ContainsKey("SUPABASE_ANON_KEY")) {
  $SupabaseAnonKey = $dotenv["SUPABASE_ANON_KEY"]
}
if ([string]::IsNullOrWhiteSpace($SupabaseServiceRoleKey) -and $dotenv.ContainsKey("SUPABASE_SERVICE_ROLE_KEY")) {
  $SupabaseServiceRoleKey = $dotenv["SUPABASE_SERVICE_ROLE_KEY"]
}

Require-Value -Value $AppUrl -Name "AppUrl or APP_URL in .env"
Require-Value -Value $SupabaseUrl -Name "SupabaseUrl or SUPABASE_URL in .env"
Require-Value -Value $SupabaseAnonKey -Name "SupabaseAnonKey or SUPABASE_ANON_KEY in .env"
Require-Value -Value $SupabaseServiceRoleKey -Name "SupabaseServiceRoleKey or SUPABASE_SERVICE_ROLE_KEY in .env"

Write-Step "Checking Azure CLI login"
Ensure-AzureCliLoggedIn

if ($SubscriptionId) {
  Write-Step "Selecting subscription"
  az account set --subscription $SubscriptionId
}

Write-Step "Creating deployment package"
$zipPath = New-DeploymentZip -ProjectRoot $projectRoot

Write-Step "Ensuring resource group"
az group create `
  --name $ResourceGroup `
  --location $Location `
  --only-show-errors | Out-Null

Write-Step "Ensuring App Service plan"
Ensure-Plan -ResourceGroupName $ResourceGroup -Plan $PlanName -AzureLocation $Location

Write-Step "Ensuring web app"
Ensure-WebApp -ResourceGroupName $ResourceGroup -Plan $PlanName -Name $AppName -NodeRuntime $Runtime

Write-Step "Configuring startup command"
az webapp config set `
  --resource-group $ResourceGroup `
  --name $AppName `
  --startup-file "npm run start:api" `
  --only-show-errors | Out-Null

Write-Step "Configuring app settings"
az webapp config appsettings set `
  --resource-group $ResourceGroup `
  --name $AppName `
  --settings `
    SCM_DO_BUILD_DURING_DEPLOYMENT=true `
    APP_URL=$AppUrl `
    SERVE_STATIC=false `
    SUPABASE_URL=$SupabaseUrl `
    SUPABASE_ANON_KEY=$SupabaseAnonKey `
    SUPABASE_SERVICE_ROLE_KEY=$SupabaseServiceRoleKey `
  --only-show-errors | Out-Null

Write-Step "Deploying ZIP package"
az webapp deployment source config-zip `
  --resource-group $ResourceGroup `
  --name $AppName `
  --src $zipPath `
  --track-status true `
  --timeout 1800 `
  --only-show-errors | Out-Null

$defaultHostName = az webapp show `
  --resource-group $ResourceGroup `
  --name $AppName `
  --query "defaultHostName" `
  --output tsv

$healthUrl = "https://$defaultHostName/api/health"

Write-Step "Deployment finished"
Write-Host "Web app name : $AppName" -ForegroundColor Green
Write-Host "Base URL     : https://$defaultHostName" -ForegroundColor Green
Write-Host "Health check : $healthUrl" -ForegroundColor Green
Write-Host ""
Write-Host "Next step: set your frontend VITE_API_BASE_URL to https://$defaultHostName/api and redeploy the frontend." -ForegroundColor Yellow
