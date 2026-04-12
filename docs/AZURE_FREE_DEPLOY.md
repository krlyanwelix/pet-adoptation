# Azure Free-Tier Backend Deploy

This project's backend entry point is `server/index.ts`, and it can be deployed to Azure App Service `F1`.

## Prerequisites

- Azure CLI installed
- An active Azure subscription
- These backend environment variables ready:
  - `APP_URL`
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `SUPABASE_SERVICE_ROLE_KEY`

## Sign In

From the project root:

```powershell
az login --use-device-code
```

If you have multiple subscriptions:

```powershell
az account set --subscription "<your-subscription-id>"
```

## One-Command Deploy

From the project root:

```powershell
.\scripts\deploy-azure-free.ps1 `
  -ResourceGroup "rg-pet-adoptation" `
  -Location "southeastasia" `
  -PlanName "asp-pet-adoptation-free" `
  -AppName "pet-adopt-api-your-unique-suffix" `
  -AppUrl "https://your-frontend-domain"
```

The script will:

- Create the resource group
- Create a Linux `F1` App Service plan
- Create a Node.js web app
- Set the startup command to `npm run start:api`
- Apply backend environment variables
- Create a ZIP package and deploy it

If `.env` already contains `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, and `APP_URL`, the script will use them automatically. Any command-line value you pass will override `.env`.

## Verify

After deployment, open:

```text
https://<your-app-name>.azurewebsites.net/api/health
```

You should get a JSON response containing `ok: true`.

## Frontend Update

Set the frontend environment variable to:

```text
VITE_API_BASE_URL=https://<your-app-name>.azurewebsites.net/api
```

Then redeploy the frontend.

## Notes

- This is the Azure App Service `F1` path, suitable for demos and light testing.
- The script defaults to `southeastasia`, which is a better fallback when another region has no free capacity.
- The deployment package excludes `.env`, `node_modules`, `.git`, `dist`, and other local-only folders.
- If you later want a more flexible always-free style option, move this backend to Azure Container Apps Consumption.
