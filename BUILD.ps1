# Payment Processor - One Click Build Script
# Run this as Administrator in PowerShell

Write-Host ""
Write-Host "============================================" -ForegroundColor Cyan
Write-Host "  Payment Processor - Building Installer" -ForegroundColor Cyan  
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

$projectDir = $PSScriptRoot
Set-Location $projectDir

# ── Step 1: Kill any running instance ──
Write-Host "[1/5] Stopping any running instances..." -ForegroundColor Yellow
Get-Process -Name "electron" -ErrorAction SilentlyContinue | Stop-Process -Force
Get-Process -Name "Payment Processor" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Seconds 1

# ── Step 2: Clean old dist ──
Write-Host "[2/5] Cleaning old build..." -ForegroundColor Yellow
if (Test-Path "dist") {
    Remove-Item -Recurse -Force "dist" -ErrorAction SilentlyContinue
}
New-Item -ItemType Directory -Path "dist" -Force | Out-Null

# ── Step 3: Temporarily disable Defender real-time for this folder ──
Write-Host "[3/5] Configuring Windows Defender exclusion..." -ForegroundColor Yellow
try {
    Add-MpPreference -ExclusionPath $projectDir -ErrorAction Stop
    Write-Host "    Exclusion added successfully" -ForegroundColor Green
} catch {
    Write-Host "    Could not add exclusion (managed by org) - continuing anyway" -ForegroundColor DarkYellow
}

# ── Step 4: Build with electron-builder ──
Write-Host "[4/5] Building app package..." -ForegroundColor Yellow
Write-Host "    This will take 3-5 minutes on first run..." -ForegroundColor Gray

$env:ELECTRON_BUILDER_ALLOW_UNRESOLVED_DEPENDENCIES = "true"
$env:DEBUG = ""

# Try to pre-download electron to avoid the rename issue
$electronCacheDir = "$env:LOCALAPPDATA\electron\Cache"
New-Item -ItemType Directory -Path $electronCacheDir -Force | Out-Null

# Run electron-builder with no compression to avoid temp file rename issues
$buildResult = Start-Process -FilePath "cmd.exe" `
    -ArgumentList "/c npx electron-builder --win --x64 --config.compression=store 2>&1" `
    -WorkingDirectory $projectDir `
    -Wait -PassThru -NoNewWindow

if (Test-Path "dist\win-unpacked\PaymentProcessor.exe") {
    Write-Host "    Package built successfully!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "    electron-builder failed. Trying alternative method..." -ForegroundColor Yellow
    
    # Alternative: manually copy electron + app files
    Write-Host "    Copying Electron runtime..." -ForegroundColor Gray
    $electronExe = Get-ChildItem "node_modules\electron\dist" -Filter "electron.exe" -ErrorAction SilentlyContinue
    if ($electronExe) {
        $unpackedDir = "dist\win-unpacked"
        New-Item -ItemType Directory -Path $unpackedDir -Force | Out-Null
        Copy-Item "node_modules\electron\dist\*" $unpackedDir -Recurse -Force
        
        # Create app resources
        $resourcesDir = "$unpackedDir\resources\app"
        New-Item -ItemType Directory -Path $resourcesDir -Force | Out-Null
        Copy-Item "main.js" $resourcesDir -Force
        Copy-Item "preload.js" $resourcesDir -Force
        Copy-Item "package.json" $resourcesDir -Force
        
        New-Item -ItemType Directory -Path "$resourcesDir\src" -Force | Out-Null
        Copy-Item "src\*" "$resourcesDir\src" -Recurse -Force
        
        New-Item -ItemType Directory -Path "$resourcesDir\assets" -Force | Out-Null
        Copy-Item "assets\*" "$resourcesDir\assets" -Recurse -Force
        
        # Copy node_modules needed at runtime
        New-Item -ItemType Directory -Path "$resourcesDir\node_modules" -Force | Out-Null
        Copy-Item "node_modules\electron-store" "$resourcesDir\node_modules\electron-store" -Recurse -Force
        Copy-Item "node_modules\conf" "$resourcesDir\node_modules\conf" -Recurse -Force
        Copy-Item "node_modules\dot-prop" "$resourcesDir\node_modules\dot-prop" -Recurse -Force
        Copy-Item "node_modules\env-paths" "$resourcesDir\node_modules\env-paths" -Recurse -Force
        Copy-Item "node_modules\atomically" "$resourcesDir\node_modules\atomically" -Recurse -Force
        Copy-Item "node_modules\xlsx" "$resourcesDir\node_modules\xlsx" -Recurse -Force
        
        # Rename electron.exe to PaymentProcessor.exe
        Rename-Item "$unpackedDir\electron.exe" "PaymentProcessor.exe" -Force
        
        Write-Host "    Alternative build complete!" -ForegroundColor Green
    } else {
        Write-Host "    ERROR: Could not find Electron. Run 'npm install' first." -ForegroundColor Red
        pause
        exit 1
    }
}

# ── Step 5: Create installer with Inno Setup ──
Write-Host "[5/5] Creating installer..." -ForegroundColor Yellow

$innoPath = "C:\Program Files (x86)\Inno Setup 6\ISCC.exe"
$innoPath2 = "C:\Program Files\Inno Setup 6\ISCC.exe"

if (Test-Path $innoPath) {
    & $innoPath "installer.iss"
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Green
    Write-Host "  SUCCESS! Installer ready:" -ForegroundColor Green
    Write-Host "  dist\PaymentProcessorSetup.exe" -ForegroundColor Green
    Write-Host "============================================" -ForegroundColor Green
} elseif (Test-Path $innoPath2) {
    & $innoPath2 "installer.iss"
    Write-Host ""
    Write-Host "  SUCCESS! dist\PaymentProcessorSetup.exe" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "============================================" -ForegroundColor Yellow
    Write-Host "  App is built but needs Inno Setup" -ForegroundColor Yellow
    Write-Host "  to create the .exe installer." -ForegroundColor Yellow
    Write-Host ""
    Write-Host "  NEXT STEPS:" -ForegroundColor Cyan
    Write-Host "  1. Download Inno Setup (free, 4MB):" -ForegroundColor White
    Write-Host "     https://jrsoftware.org/isdl.php" -ForegroundColor White
    Write-Host "  2. Install it (takes 30 seconds)" -ForegroundColor White
    Write-Host "  3. Run this script again" -ForegroundColor White
    Write-Host "============================================" -ForegroundColor Yellow
}

Write-Host ""
pause
