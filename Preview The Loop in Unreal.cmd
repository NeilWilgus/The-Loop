@echo off
setlocal
set "UE=%USERPROFILE%\Epic Games\UE_5.9\Engine\Binaries\Win64\UnrealEditor.exe"
if not exist "%UE%" (
  echo Unreal Engine 5.9 was not found at "%UE%".
  pause
  exit /b 1
)
start "The Loop" "%UE%" "%~dp0Unreal\TheLoop.uproject" /Game/Maps/TheLoop -game -windowed -ResX=1440 -ResY=810 -NoSplash -LoopPreview -Sound
