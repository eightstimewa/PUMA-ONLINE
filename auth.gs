/**
 * ============================================================================
 * UD. PUMA - MODUL AUTENTIKASI & KEAMANAN PIN (auth.gs)
 * ============================================================================
 * Menangani verifikasi PIN akses masuk aplikasi, pembaruan PIN keamanan,
 * dan sinkronisasi dengan sheet "TokoProfile".
 * 
 * Pengaturan PIN disimpan di Google Sheets tab "TokoProfile" kolom ke-9 (PIN Akses)
 * sehingga Pemilik Toko dapat mengubah PIN melalui Web App / APK maupun
 * langsung mengedit sel di Google Sheets dari mana saja di seluruh dunia.
 */

var DEFAULT_PIN = "1234";

/**
 * 1. Ambil PIN Keamanan Aktif dari Google Sheets TokoProfile
 */
function getActivePin_() {
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("TokoProfile");
    if (!sheet || sheet.getLastRow() < 2) return DEFAULT_PIN;

    var numCols = sheet.getLastColumn();
    if (numCols < 9) {
      // Tambahkan kolom PIN Akses jika belum ada
      sheet.getRange(1, 9).setValue("PIN Akses");
      sheet.getRange(2, 9).setValue(DEFAULT_PIN);
      return DEFAULT_PIN;
    }

    var val = sheet.getRange(2, 9).getDisplayValue();
    val = String(val || "").trim();
    return val ? val : DEFAULT_PIN;
  } catch (err) {
    Logger.log("Error getActivePin_: " + err.message);
    return DEFAULT_PIN;
  }
}

/**
 * 2. Verifikasi PIN Masuk Aplikasi
 * Dipanggil saat aplikasi Web App / APK pertama kali dibuka
 */
function verifyPin(inputPin) {
  try {
    var activePin = getActivePin_();
    var entered = String(inputPin || "").trim();

    if (!entered) {
      return { success: false, error: "Masukkan PIN keamanan Anda." };
    }

    if (entered === activePin) {
      return {
        success: true,
        message: "PIN Benar. Akses diberikan!",
        authenticated: true
      };
    } else {
      return {
        success: false,
        error: "PIN yang Anda masukkan salah. Silakan coba lagi.",
        authenticated: false
      };
    }
  } catch (err) {
    return { success: false, error: "Terjadi kesalahan: " + err.message };
  }
}

/**
 * 3. Ubah PIN Keamanan (Bisa Diubah di Mana Saja)
 * Payload: { oldPin: "...", newPin: "..." }
 */
function updatePin(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, error: "Server sibuk. Coba sesaat lagi." };
  }

  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("TokoProfile");
    if (!sheet) {
      setupDatabase();
      sheet = ss.getSheetByName("TokoProfile");
    }

    var activePin = getActivePin_();
    var oldPin = String(payload.oldPin || "").trim();
    var newPin = String(payload.newPin || "").trim();

    // Verifikasi PIN Lama (kecuali jika belum pernah diset)
    if (oldPin !== activePin) {
      return { success: false, error: "PIN lama yang Anda masukkan tidak cocok." };
    }

    // Validasi PIN Baru: minimal 4 digit angka
    if (!newPin || newPin.length < 4 || newPin.length > 8) {
      return { success: false, error: "PIN baru harus terdiri dari 4 sampai 8 digit angka." };
    }

    if (!/^\d+$/.test(newPin)) {
      return { success: false, error: "PIN baru hanya boleh berisi karakter angka (0-9)." };
    }

    // Pastikan kolom 9 tersedia
    if (sheet.getLastColumn() < 9) {
      sheet.getRange(1, 9).setValue("PIN Akses");
    }

    // Simpan PIN baru di baris ke-2 kolom ke-9
    sheet.getRange(2, 9).setValue(newPin);
    SpreadsheetApp.flush();

    return {
      success: true,
      message: "PIN Keamanan berhasil diperbarui! Gunakan PIN baru ini untuk masuk.",
      newPin: newPin
    };
  } catch (err) {
    return { success: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

