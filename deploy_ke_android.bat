@echo off
title UD. PUMA - Auto Deploy ke Google Apps Script & APK Android
cd /d "%~dp0"

set "DEPLOYMENT_ID=AKfycby88nErTvyAtBw_Jb4pQ02x34NJ9p5q7XIOUA9d3RA2qjYutv7gWk7sdgDKYOnE8frzeg"

echo ============================================================================
echo   UD. PUMA - SINKRONISASI 1-KLIK KE GOOGLE APPS SCRIPT ^& APK ANDROID
echo ============================================================================
echo.

:: 1. Validasi sintaks JavaScript di index.html sebelum upload
echo [1/5] Memeriksa sintaks JavaScript di index.html...
powershell -NoProfile -Command "$html = Get-Content -Raw -Encoding UTF8 'index.html'; $m = [regex]::Matches($html, '<script>([\s\S]*?)</script>'); $i = 0; foreach ($x in $m) { $i++; $c = $x.Groups[1].Value; if ($c.Trim().Length -gt 0) { $t = Join-Path $env:TEMP ('udpuma_chk_' + $i + '.js'); Set-Content -Path $t -Value $c -Encoding UTF8; node --check $t; $ec = $LASTEXITCODE; Remove-Item $t -ErrorAction SilentlyContinue; if ($ec -ne 0) { exit $ec } } }"
if errorlevel 1 (
    echo.
    echo [ERROR] Ditemukan error sintaks di index.html! Upload dibatalkan agar APK tidak rusak.
    pause
    exit /b 1
)
echo [OK] Sintaks index.html bersih.
echo.

:: 2. Cek status login clasp
echo [2/5] Memeriksa login Google Apps Script (clasp)...
if exist "%USERPROFILE%\.clasprc.json" goto :login_ok
echo.
echo [INFO] Anda belum login clasp di komputer ini (cukup dilakukan 1x saja).
echo PENTING:
echo   1. Browser akan terbuka. Login dengan akun Google pemilik Spreadsheet UD. PUMA.
echo   2. Pastikan Google Apps Script API sudah AKTIF di:
echo      https://script.google.com/home/usersettings
echo.
pause
call clasp login
if errorlevel 1 (
    echo.
    echo [ERROR] Login clasp gagal. Pastikan koneksi internet aktif dan coba lagi.
    pause
    exit /b 1
)
:login_ok
echo [OK] Akun clasp sudah login.
echo.

:: 3. Cek konfigurasi .clasp.json (Script ID)
echo [3/5] Memeriksa Script ID proyek Apps Script (.clasp.json)...
if exist ".clasp.json" goto :clasp_ok
echo.
echo [INFO] File .clasp.json belum ada (cukup diisi 1x saja).
echo Cara mengambil Script ID:
echo   1. Buka Google Sheets UD. PUMA ^> Ekstensi ^> Apps Script
echo   2. Klik Setelan Projek (ikon roda gigi di menu kiri)
echo   3. Salin bagian "ID Skrip" / "Script ID"
echo.
set "INPUT_SCRIPT_ID="
set /p "INPUT_SCRIPT_ID=Tempelkan Script ID di sini lalu tekan Enter: "
if "%INPUT_SCRIPT_ID%"=="" (
    echo [ERROR] Script ID tidak boleh kosong.
    pause
    exit /b 1
)
powershell -NoProfile -Command "$sid = '%INPUT_SCRIPT_ID%'.Trim(); $obj = @{ scriptId = $sid; rootDir = '.' }; $json = ($obj | ConvertTo-Json -Compress); [System.IO.File]::WriteAllText((Join-Path $PWD '.clasp.json'), $json, (New-Object System.Text.UTF8Encoding $false))"
if errorlevel 1 (
    echo [ERROR] Gagal membuat file .clasp.json.
    pause
    exit /b 1
)
echo [OK] .clasp.json berhasil dibuat.
:clasp_ok
echo [OK] .clasp.json ditemukan.
echo.

:: 4. Push file terbaru ke Google Apps Script
echo [4/5] Mengunggah code.gs, auth.gs, setup.gs, dan index.html ke Google Apps Script...
call clasp push -f
if errorlevel 1 (
    echo.
    echo [ERROR] Gagal push ke Google Apps Script.
    echo Periksa hal berikut:
    echo   1. Aktifkan "Google Apps Script API" di https://script.google.com/home/usersettings
    echo   2. Pastikan Script ID di file .clasp.json sudah benar dan milik akun yang login.
    echo   3. Jika ingin ganti akun Google, jalankan: clasp logout lalu jalankan file ini lagi.
    pause
    exit /b 1
)
echo [OK] File berhasil diunggah ke Google Apps Script.
echo.

:: 5. Update Deployment yang terhubung ke APK Android (URL /exec tetap sama)
echo [5/5] Memperbarui versi Web App pada Deployment APK Android...
for /f %%t in ('powershell -NoProfile -Command "Get-Date -Format yyyyMMdd-HHmm"') do set "TS=%%t"
call clasp redeploy %DEPLOYMENT_ID% -d "Auto-update UD. PUMA (%TS%)"
if errorlevel 1 (
    echo.
    echo [PERINGATAN] Redeploy deployment ID gagal.
    echo Cek daftar deployment dengan perintah: clasp deployments
    echo Pastikan Deployment ID di MainActivity.java cocok dengan deployment aktif Anda.
    pause
    exit /b 1
)

echo.
echo ============================================================================
echo   BERHASIL! VERSI TERBARU SUDAH LIVE KE GOOGLE APPS SCRIPT ^& APK ANDROID!
echo ============================================================================
echo   Silakan tutup penuh aplikasi UD. PUMA di HP Android lalu buka kembali
echo   untuk langsung melihat tampilan ^& fitur terbarunya.
echo ============================================================================
echo.
pause
exit /b 0
