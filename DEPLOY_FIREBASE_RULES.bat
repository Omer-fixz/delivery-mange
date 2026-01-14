@echo off
chcp 65001 >nul
echo ═══════════════════════════════════════════════════════════
echo     🔥 رفع قواعد Firebase - اختصار سريع 🔥
echo ═══════════════════════════════════════════════════════════
echo.

echo [1/2] الانتقال لمجلد firebase...
cd /d "%~dp0\firebase"

if not exist firebase.json (
    echo ❌ خطأ: لم يتم العثور على مجلد firebase
    echo.
    pause
    exit /b 1
)

echo ✅ تم الانتقال لمجلد firebase
echo.

echo [2/2] تشغيل سكريبت الرفع...
echo.
call deploy-rules.bat
