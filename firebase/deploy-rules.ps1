# تعيين الترميز إلى UTF-8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

Write-Host "====================================" -ForegroundColor Cyan
Write-Host "رفع قواعد Firebase" -ForegroundColor Cyan
Write-Host "====================================" -ForegroundColor Cyan
Write-Host ""

# الانتقال لمجلد السكريبت
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $scriptPath

Write-Host "[1/3] التحقق من المجلد الحالي..." -ForegroundColor Yellow
if (-not (Test-Path "firebase.json")) {
    Write-Host "❌ خطأ: لم يتم العثور على firebase.json" -ForegroundColor Red
    Write-Host "تأكد من أنك في المجلد الصحيح" -ForegroundColor Red
    Read-Host "اضغط Enter للخروج"
    exit 1
}
Write-Host "✅ تم العثور على firebase.json" -ForegroundColor Green

Write-Host ""
Write-Host "[2/3] التحقق من ملفات القواعد..." -ForegroundColor Yellow
if (-not (Test-Path "firestore.rules")) {
    Write-Host "❌ خطأ: لم يتم العثور على firestore.rules" -ForegroundColor Red
    Read-Host "اضغط Enter للخروج"
    exit 1
}
if (-not (Test-Path "firestore.indexes.json")) {
    Write-Host "❌ خطأ: لم يتم العثور على firestore.indexes.json" -ForegroundColor Red
    Read-Host "اضغط Enter للخروج"
    exit 1
}
Write-Host "✅ تم العثور على جميع الملفات المطلوبة" -ForegroundColor Green

Write-Host ""
Write-Host "[3/3] رفع القواعد إلى Firebase..." -ForegroundColor Yellow
firebase deploy --only firestore:rules,firestore:indexes

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "====================================" -ForegroundColor Green
    Write-Host "✅ نعم 123 - تم الدخول للمجلد الصحيح ورفع القواعد بنجاح" -ForegroundColor Green
    Write-Host "====================================" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ فشل رفع القواعد" -ForegroundColor Red
    Write-Host "تحقق من اتصالك بالإنترنت وتسجيل دخولك إلى Firebase" -ForegroundColor Red
}

Write-Host ""
Read-Host "اضغط Enter للخروج"
