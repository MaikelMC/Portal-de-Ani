# Script para iniciar el backend de Django
# Ejecutar desde la carpeta raíz: .\start_backend.ps1

Write-Host "🚀 Iniciando Backend - El Portal de Ani..." -ForegroundColor Green
Write-Host ""

$backendPath = "Version migrada\backend"

if (Test-Path $backendPath) {
    Set-Location $backendPath
    Write-Host "📍 Ubicación: $backendPath" -ForegroundColor Cyan
    Write-Host "🔧 Iniciando servidor Django en http://127.0.0.1:8000" -ForegroundColor Yellow
    Write-Host ""
    
    & "C:/Users/Maikel De Arma/Desktop/Ptojects/Portal de Ani/.venv/Scripts/python.exe" manage.py runserver
} else {
    Write-Host "❌ Error: No se encuentra la carpeta backend" -ForegroundColor Red
}
