# Script para iniciar el frontend de React
# Ejecutar desde la carpeta raíz: .\start_frontend.ps1

Write-Host "🚀 Iniciando Frontend - El Portal de Ani..." -ForegroundColor Green
Write-Host ""

$frontendPath = "Version migrada\frontend"

if (Test-Path $frontendPath) {
    Set-Location $frontendPath
    Write-Host "📍 Ubicación: $frontendPath" -ForegroundColor Cyan
    Write-Host "🔧 Iniciando servidor Vite en http://localhost:5173" -ForegroundColor Yellow
    Write-Host ""
    
    npm run dev
} else {
    Write-Host "❌ Error: No se encuentra la carpeta frontend" -ForegroundColor Red
}
