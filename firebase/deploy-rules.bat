@echo off
chcp 65001 >nul
echo ====================================
echo رفع قواعد Firebase
echo ====================================
echo.

echo [1/3] التحقق من المجلد الحالي...
cd /d "%~dp0"
if not exist firebase.json (
    echo ❌ خطأ: لم يتم العثور على firebase.json
    echo تأكد من أنك في المجلد الصحيح
    pause
    exit /b 1
)
echo ✅ تم العثور على firebase.json

echo.
echo [2/3] التحقق من ملفات القواعد...
if not exist firestore.rules (
    echo ❌ خطأ: لم يتم العثور على firestore.rules
    pause
    exit /b 1
)
if not exist firestore.indexes.json (
    echo ❌ خطأ: لم يتم العثور على firestore.indexes.json
    pause
    exit /b 1
)
echo ✅ تم العثور على جميع الملفات المطلوبة

echo.
echo [3/3] رفع القواعد إلى Firebase...
firebase deploy --only firestore:rules,firestore:indexes

if %ERRORLEVEL% EQU 0 (
    echo.
    echo ====================================
    echo ✅ نعم 123 - تم الدخول للمجلد الصحيح ورفع القواعد بنجاح
    echo ====================================
) else (
    echo.
    echo ❌ فشل رفع القواعد
    echo تحقق من اتصالك بالإنترنت وتسجيل دخولك إلى Firebase
)

echo.
pause
