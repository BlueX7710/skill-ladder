# Builds the app from the Yard's sources (yard/, shared/, icons.js) with tools/build.mjs:
#   skill-ladder.html      the whole app in one file, for the Claude artifact
#   app/                   the installable Android web app: the same page plus app-src/ (manifest, offline worker, install button, update notice)
# Both are generated, so don't edit them. Needs Node.
# Run:  powershell -ExecutionPolicy Bypass -File build-app.ps1
$ErrorActionPreference = "Stop"
$root = $PSScriptRoot
$out = Join-Path $root "app"
& node (Join-Path $root "tools\build.mjs") yard --ship --out skill-ladder.html --app app
if ($LASTEXITCODE -ne 0) { throw "The app was not built. The reason is above." }
foreach ($f in "manifest.webmanifest", "sw.js", "netlify.toml") { Copy-Item (Join-Path $root "app-src\$f") (Join-Path $out $f) -Force }
Get-ChildItem (Join-Path $root "app-src") -Filter "icon-*.png" | Copy-Item -Destination $out -Force
