# Run this script from the Oil_App folder to initialize git, commit files, add the GitHub remote, and push.
$repoPath = Split-Path -Parent $MyInvocation.MyCommand.Definition
Set-Location $repoPath

# Use the full path to git.exe since it may not be on PATH in all PowerShell sessions
$gitPath = "C:\Program Files\Git\cmd\git.exe"

if (-not (Test-Path $gitPath)) {
    Write-Error "Git not found at $gitPath. Please install Git for Windows."
    exit 1
}

# Configure git user identity (for this repo)
& $gitPath config user.email "user@example.com"
& $gitPath config user.name "Oil App User"

if (-not (Test-Path .git)) {
    & $gitPath init
}

Set-Content -Path .gitignore -Value "node_modules/`r`n.DS_Store" -Encoding utf8

& $gitPath add .

if (-not (& $gitPath diff --cached --quiet)) {
    & $gitPath commit -m "Initial oil field app"
}

try {
    & $gitPath remote remove origin 2>$null
} catch {
}

& $gitPath remote add origin https://github.com/movergaard-alt/Oil-App.git
& $gitPath branch -M main
& $gitPath push -u origin main
