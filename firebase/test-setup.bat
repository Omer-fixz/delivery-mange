@echo off
chcp 65001 >nul
echo ====================================
echo اختبار إعداد Firebase
echo ====================================
echo.

echo [1/5] التحقق من تثبيت Firebase CLI...
where firebase >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ❌ Firebase CLI غير مثبت
    echo.
    echo لتثبيته، قم بتشغيل:
    echo npm install -g firebase-tools
    echo.
    pause
    exit /b 1
)
echo ✅ Firebase CLI مثبت

echo.
echo [2/5] التحقق من المجلد الحالي...
cd /d "%~dp0"
if not exist firebase.json (
    echo ❌ خطأ: لم يتم العثور على firebase.json
    pause
    exit /b 1
)
echo ✅ المجلد صحيح

echo.
echo [3/5] التحقق من ملفات القواعد...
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
echo ✅ جميع الملفات موجودة

echo.
echo [4/5] التحقق من تسجيل الدخول...
firebase projects:list >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo ⚠️  لم تسجل دخول إلى Firebase
    echo.
    echo لتسجيل الدخول، قم بتشغيل:
    echo firebase login
    echo.
    pause
    exit /b 1
)
echo ✅ تم تسجيل الدخول

echo.
echo [5/5] عرض المشاريع المتاحة...
firebase projects:list

echo.
echo ====================================
echo ✅ الإعداد صحيح - جاهز للرفع!
echo ====================================
echo.
echo لرفع القواعد الآن، قم بتشغيل:
echo deploy-rules.bat
echo.
pause
