##########################################################################
# generate_icon.ps1 — Generate placeholder icon untuk APK UD. PUMA
# Jalankan: powershell -ExecutionPolicy Bypass -File generate_icon.ps1
##########################################################################

Add-Type -AssemblyName System.Drawing

function Create-Icon {
    param([string]$OutputPath, [int]$Size)
    
    # Buat direktori jika belum ada
    $dir = Split-Path $OutputPath
    if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir -Force | Out-Null }
    
    # Buat bitmap
    $bmp = New-Object System.Drawing.Bitmap($Size, $Size)
    $g = [System.Drawing.Graphics]::FromImage($bmp)
    $g.SmoothingMode = 'AntiAlias'
    $g.TextRenderingHint = 'AntiAlias'
    
    # Background gradient rose (rounded corner workaround via flood fill)
    $bgBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(255, 225, 29, 72))
    $g.FillRectangle($bgBrush, 0, 0, $Size, $Size)
    
    # Lingkaran luar dekoratif
    $circleBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::FromArgb(40, 255, 255, 255))
    $padding = [int]($Size * 0.05)
    $g.FillEllipse($circleBrush, $padding, $padding, $Size - 2*$padding, $Size - 2*$padding)
    
    # Text "P" besar di tengah
    $fontSize = [int]($Size * 0.45)
    $font = New-Object System.Drawing.Font("Arial", $fontSize, [System.Drawing.FontStyle]::Bold)
    $textBrush = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $sf = New-Object System.Drawing.StringFormat
    $sf.Alignment = 'Center'
    $sf.LineAlignment = 'Center'
    $rect = New-Object System.Drawing.RectangleF(0, 0, $Size, $Size)
    $g.DrawString("P", $font, $textBrush, $rect, $sf)
    
    # Simpan
    $bmp.Save($OutputPath, [System.Drawing.Imaging.ImageFormat]::Png)
    $g.Dispose()
    $bmp.Dispose()
    
    Write-Host "✅ Created: $OutputPath ($Size x $Size)"
}

$base = "$PSScriptRoot\app\src\main\res"

# Generate semua ukuran icon
Create-Icon "$base\mipmap-mdpi\ic_launcher.png" 48
Create-Icon "$base\mipmap-mdpi\ic_launcher_round.png" 48
Create-Icon "$base\mipmap-hdpi\ic_launcher.png" 72
Create-Icon "$base\mipmap-hdpi\ic_launcher_round.png" 72
Create-Icon "$base\mipmap-xhdpi\ic_launcher.png" 96
Create-Icon "$base\mipmap-xhdpi\ic_launcher_round.png" 96
Create-Icon "$base\mipmap-xxhdpi\ic_launcher.png" 144
Create-Icon "$base\mipmap-xxhdpi\ic_launcher_round.png" 144
Create-Icon "$base\mipmap-xxxhdpi\ic_launcher.png" 192
Create-Icon "$base\mipmap-xxxhdpi\ic_launcher_round.png" 192

Write-Host ""
Write-Host "🎉 Semua icon berhasil di-generate!"
Write-Host "Sekarang buka project di Android Studio dan Build APK."

