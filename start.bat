@echo off
cd /d "%~dp0"
if exist .venv\Scripts\python.exe goto ready
where py >nul 2>nul
if errorlevel 1 (python -m venv .venv) else (py -3 -m venv .venv)
if errorlevel 1 goto done
:ready
.venv\Scripts\python.exe -c "from PIL import Image" 2>nul || .venv\Scripts\python.exe -m pip install "Pillow>=11.3"
if errorlevel 1 goto done
.venv\Scripts\python.exe server.py
:done
pause
