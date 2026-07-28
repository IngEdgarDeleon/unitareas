@echo off
title UniTareas - Servidor
cd /d "%~dp0"

echo ============================================
echo   Iniciando UniTareas...
echo ============================================
echo.

rem Instala las dependencias solo la primera vez
if not exist "node_modules" (
    echo Instalando dependencias por primera vez, espera un momento...
    call npm install
    echo.
)

rem Abre el navegador automaticamente despues de 4 segundos
start "" cmd /c "timeout /t 4 >nul & start http://localhost:3000"

echo La app se esta abriendo en tu navegador...
echo Direccion: http://localhost:3000
echo.
echo Para DETENER la app: cierra esta ventana o presiona Ctrl+C
echo.

call npm start

pause
