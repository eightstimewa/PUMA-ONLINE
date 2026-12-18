# 📱 UD. PUMA Kasir — Panduan Build APK Android

## Struktur Project
```
apk-project/
├── app/
│   ├── src/main/
│   │   ├── java/id/udpuma/kasir/
│   │   │   └── MainActivity.java      ← WebView wrapper utama
│   │   ├── res/
│   │   │   ├── layout/activity_main.xml
│   │   │   ├── values/strings.xml
│   │   │   ├── values/styles.xml
│   │   │   ├── xml/network_security_config.xml
│   │   │   └── mipmap-*/              ← Icon APK (tambahkan manual)
│   │   └── AndroidManifest.xml
│   ├── build.gradle
│   └── proguard-rules.pro
├── gradle/wrapper/
│   └── gradle-wrapper.properties
├── build.gradle
├── settings.gradle
└── gradle.properties
```

---

## ✅ LANGKAH 1: Ganti URL Web App

Buka file: `app/src/main/java/id/udpuma/kasir/MainActivity.java`

Ganti baris:
```java
private static final String WEB_APP_URL = "https://script.google.com/macros/s/GANTI_DENGAN_URL_DEPLOYMENT_ANDA/exec";
```

Dengan URL deployment Google Apps Script milikmu. Format URL-nya:
```
https://script.google.com/macros/s/AKfycb.../exec
```

**Cara dapat URL deployment:**
1. Buka Google Apps Script project UD. PUMA
2. Klik **Deploy → New Deployment**
3. Pilih type: **Web app**
4. Execute as: **Me (your Gmail)**
5. Who has access: **Anyone** (atau Anyone with link)
6. Klik **Deploy** → Copy URL

---

## ✅ LANGKAH 2: Tambah Icon APK

Taruh file icon PNG di folder berikut (buat folder jika belum ada):

| Folder | Ukuran |
|--------|--------|
| `res/mipmap-mdpi/` | 48×48 px |
| `res/mipmap-hdpi/` | 72×72 px |
| `res/mipmap-xhdpi/` | 96×96 px |
| `res/mipmap-xxhdpi/` | 144×144 px |
| `res/mipmap-xxxhdpi/` | 192×192 px |

Nama file: `ic_launcher.png` dan `ic_launcher_round.png`

**Cara cepat:** Gunakan [Android Asset Studio](https://romannurik.github.io/AndroidAssetStudio/icons-launcher.html) untuk generate icon.

---

## ✅ LANGKAH 3: Build APK di Android Studio

### Opsi A: Android Studio (Recommended)
1. Install [Android Studio](https://developer.android.com/studio)
2. Buka folder `apk-project/` ini di Android Studio
3. Tunggu Gradle sync selesai
4. **Build → Build APK(s)** → pilih `release` atau `debug`
5. APK tersimpan di: `app/build/outputs/apk/release/app-release-unsigned.apk`

### Opsi B: Online Build (Tanpa Install Apapun)
Gunakan salah satu layanan ini:

1. **[GoNative.io](https://gonative.io)** — Upload URL, generate APK otomatis
   - Gratis untuk testing
   - Langsung dapat file APK
   
2. **[WebViewGold](https://webviewgold.com)** — Template premium WebView APK
   
3. **[Median.co](https://median.co)** — Build APK dari URL web app
   - Input URL GAS web app → download APK

---

## ✅ LANGKAH 4: Sign APK (Untuk Distribusi)

Untuk install di luar Play Store (sideload):
```bash
# Generate keystore (sekali saja)
keytool -genkey -v -keystore udpuma.keystore -alias udpuma -keyalg RSA -keysize 2048 -validity 10000

# Sign APK
apksigner sign --ks udpuma.keystore --ks-alias udpuma --out udpuma-release-signed.apk app-release-unsigned.apk

# Verify
apksigner verify udpuma-release-signed.apk
```

---

## ✅ LANGKAH 5: Install ke HP Android

### Via USB (Sideload):
```bash
adb install udpuma-release-signed.apk
```

### Via File Manager:
1. Copy APK ke HP
2. Buka file APK di HP
3. Aktifkan "Install dari sumber tidak dikenal" di Settings > Security
4. Tap Install

---

## ⚙️ Konfigurasi APK

| Setting | Value |
|---------|-------|
| App Name | UD. PUMA Kasir |
| Package ID | `id.udpuma.kasir` |
| Min Android | 7.0 (API 24) |
| Target Android | 14 (API 34) |
| Version | 4.1 (versionCode 2) |
| Orientasi | Portrait |
| Internet | Required |

---

## 🔧 Fitur APK

- ✅ Full WebView dengan JS enabled
- ✅ DOM Storage (localStorage berfungsi)  
- ✅ Upload foto material dari galeri HP
- ✅ Buka WhatsApp/tel di app eksternal
- ✅ Back button navigasi WebView
- ✅ Progress bar loading
- ✅ Halaman error offline
- ✅ Full-screen mode (no Android chrome)
- ✅ Hardware acceleration
- ✅ Screen on while in use (kasir mode)
- ✅ Network security config (HTTPS)

---

> **Catatan:** APK ini adalah WebView wrapper. Semua data tetap tersimpan di Google Sheets via Google Apps Script. Pastikan HP memiliki koneksi internet saat menggunakan aplikasi.

