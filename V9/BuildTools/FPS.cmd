@echo off
setlocal
cd /d "%~dp0"
if not exist "Druskininkai-Drift-V9.exe" (
  echo Isskleiskite visus ZIP failus kartu.
  pause
  exit /b 1
)
echo Druskininkai Drift - 720p / POTATO, LOW, MEDIUM
echo Kiekvienas bandymas rodo 240 kadru. Bandymo metu palikite langa aktyvu.
for %%G in (0 1 2) do (
  start "" /wait "Druskininkai-Drift-V9.exe" --windowed --resolution 1280x720 --audio-driver Dummy -- bench=%%G
  if errorlevel 1 goto failed
)
set "reports=%APPDATA%\Godot\app_userdata\Druskininkai Drift V9"
for %%G in (POTATO LOW MEDIUM) do (
  if not exist "%reports%\%%G.json" goto failed
  echo %%G
  type "%reports%\%%G.json"
)
echo Failai issaugoti "%reports%". Duomenys nesiunciami.
start "" explorer.exe "%reports%"
pause
exit /b
:failed
echo Bandymas nebaigtas.
pause
exit /b 1
