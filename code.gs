/**
 * ============================================================================
 * ZettBOT v4.1 - BACKEND CONTROLLER & BUSINESS LOGIC (code.gs)
 * APLIKASI KEUANGAN, KASIR (POS), & INVOICE MATERIAL "UD. PUMA"
 * ============================================================================
 */

// 1. Konstanta Pemetaan Indeks Kolom (Anti-Header String Lookup Bug)
const COL_PROFILE = {
  ID: 0,
  NAMA_TOKO: 1,
  SLOGAN: 2,
  ALAMAT: 3,
  NO_TELEPON: 4,
  REKENING_BANK: 5,
  FOOTER_NOTA: 6,
  LOGO_TOKO: 7,
  PIN_AKSES: 8
};

const COL_PRODUK = {
  ID_PRODUK: 0,
  NAMA_PRODUK: 1,
  KATEGORI: 2,
  SATUAN: 3,
  HARGA_MODAL: 4,
  HARGA_JUAL: 5,
  STOK: 6,
  STOK_MIN: 7,
  GAMBAR: 8
};

const COL_TRANSAKSI = {
  NO_INVOICE: 0,
  TANGGAL: 1,
  NAMA_PELANGGAN: 2,
  NO_HP_PELANGGAN: 3,
  ALAMAT_PELANGGAN: 4,
  TOTAL_BELANJA: 5,
  DISKON: 6,
  TOTAL_BAYAR: 7,
  SISA_PIUTANG: 8,
  STATUS_BAYAR: 9,
  CATATAN: 10
};

const COL_DETAIL = {
  ID_DETAIL: 0,
  NO_INVOICE: 1,
  ID_PRODUK: 2,
  NAMA_PRODUK: 3,
  SATUAN: 4,
  QTY: 5,
  HARGA_SATUAN: 6,
  SUBTOTAL: 7
};

const COL_KAS = {
  ID_KAS: 0,
  TANGGAL: 1,
  JENIS_KAS: 2,
  KATEGORI: 3,
  NOMINAL: 4,
  KETERANGAN: 5,
  REF_NO_INVOICE: 6
};

/**
 * Endpoint Utama Web App (doGet)
 * Mendukung:
 * 1. Panggilan API GET (contoh: ?action=getInitialData)
 * 2. Tampilan Web App langsung jika dibuka di browser
 */
function doGet(e) {
  var action = e && e.parameter && e.parameter.action;
  var callback = e && e.parameter && e.parameter.callback;
  if (action) {
    var data = null;
    if (e.parameter.data) {
      try { data = JSON.parse(e.parameter.data); } catch (ex) { data = e.parameter.data; }
    }
    return handleApiRequest_(action, data, callback);
  }

  var template = HtmlService.createTemplateFromFile("index");
  var output = template.evaluate()
    .setTitle("UD. PUMA - Manajemen Kasir, Keuangan & Faktur Material")
    .addMetaTag("viewport", "width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no")
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
  return output;
}

/**
 * Endpoint POST untuk Mutasi Data API (Transaksi, Produk, Kas, Stok, Profil, PIN)
 * Digunakan saat dipanggil dari VS Code / Standalone Web / APK Android
 */
function doPost(e) {
  var action = "";
  var data = null;

  try {
    if (e && e.postData && e.postData.contents) {
      var body = JSON.parse(e.postData.contents);
      action = body.action || "";
      data = body.data !== undefined ? body.data : body;
    } else if (e && e.parameter) {
      action = e.parameter.action || "";
      if (e.parameter.data) {
        try { data = JSON.parse(e.parameter.data); } catch (ex) { data = e.parameter.data; }
      }
    }
  } catch (ex) {
    return ContentService.createTextOutput(JSON.stringify({
      success: false,
      error: "Gagal membaca JSON request: " + ex.message
    })).setMimeType(ContentService.MimeType.JSON);
  }

  return handleApiRequest_(action, data);
}

/**
 * Dispatcher API Mandiri untuk OPSI 1 (VS Code, Web, & Mobile APK)
 */
function handleApiRequest_(action, data, callback) {
  try {
    var result = { success: false, error: "Action tidak dikenal: " + action };

    switch (action) {
      case "getInitialData":
        result = getInitialData();
        break;
      case "saveTransaction":
        result = saveTransaction(data);
        break;
      case "saveProduct":
        result = saveProduct(data);
        break;
      case "deleteProduct":
        result = deleteProduct(typeof data === "object" && data.idProduk ? data.idProduk : data);
        break;
      case "quickUpdateStock":
        result = quickUpdateStock(data);
        break;
      case "saveKasEntry":
        result = saveKasEntry(data);
        break;
      case "updateKasEntry":
        result = updateKasEntry(data);
        break;
      case "deleteKasEntry":
        result = deleteKasEntry(typeof data === "object" && data.idKas ? data.idKas : data);
        break;
      case "updateTransaksi":
        result = updateTransaksi(data);
        break;
      case "updateTokoProfile":
        result = updateTokoProfile(data);
        break;
      case "verifyPin":
        result = verifyPin(typeof data === "object" && data.pin ? data.pin : data);
        break;
      case "updatePin":
        result = updatePin(data);
        break;
      case "setupDatabase":
        result = setupDatabase();
        break;
      case "formatAllSheets":
        result = formatAllSheets();
        break;
      default:
        result = { success: false, error: "Aksi '" + action + "' tidak terdaftar pada backend." };
    }

    var jsonStr = JSON.stringify(result);
    if (callback && typeof callback === 'string' && /^[a-zA-Z0-9_]+$/.test(callback)) {
      return ContentService.createTextOutput(callback + "(" + jsonStr + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }

    return ContentService.createTextOutput(jsonStr)
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    var errObj = { success: false, error: err.message || String(err) };
    var errJson = JSON.stringify(errObj);
    if (callback && typeof callback === 'string' && /^[a-zA-Z0-9_]+$/.test(callback)) {
      return ContentService.createTextOutput(callback + "(" + errJson + ");")
        .setMimeType(ContentService.MimeType.JAVASCRIPT);
    }
    return ContentService.createTextOutput(errJson)
      .setMimeType(ContentService.MimeType.JSON);
  }
}

/**
 * Helper: Ambil spreadsheet aktif dengan validasi
 */
function getSpreadsheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("Spreadsheet aktif tidak ditemukan. Pastikan script ini terhubung ke Google Sheets.");
  }
  return ss;
}

/**
 * Format Waktu Resmi Baku Asia/Jakarta
 */
function getNowFormatted_() {
  return Utilities.formatDate(new Date(), "Asia/Jakarta", "yyyy-MM-dd HH:mm:ss");
}

/**
 * Helper: Parse angka yang aman dari format string / mata uang (Mendukung Format Rupiah & Jutaan)
 */
function parseNumber_(val) {
  if (typeof val === "number") return isNaN(val) ? 0 : val;
  if (!val) return 0;
  var s = String(val).trim();
  // Bersihkan karakter non-angka kecuali minus, titik, dan koma
  s = s.replace(/[^0-9.,-]/g, "");
  if (!s) return 0;

  var hasDot = s.indexOf('.') !== -1;
  var hasComma = s.indexOf(',') !== -1;

  if (hasDot && hasComma) {
    if (s.lastIndexOf(',') > s.lastIndexOf('.')) {
      // Format Indonesia: 11.000.000,00 -> buang titik ribuan, ganti koma desimal jadi titik
      s = s.replace(/\./g, "").replace(",", ".");
    } else {
      // Format US: 11,000,000.00 -> buang koma ribuan
      s = s.replace(/,/g, "");
    }
  } else if (hasDot) {
    var dotCount = (s.match(/\./g) || []).length;
    if (dotCount > 1) {
      // Lebih dari 1 titik -> pasti pemisah ribuan (contoh: 11.000.000)
      s = s.replace(/\./g, "");
    } else {
      // Tepat 1 titik. Cek apakah diikuti 3 digit (pemisah ribuan Indonesia: 250.000 / 50.000 / 1.500)
      var parts = s.split('.');
      if (parts[1].length === 3) {
        s = s.replace(/\./g, "");
      } else {
        // Angka desimal murni (contoh: 1.5 sak, 0.75 meter) -> pertahankan titik
      }
    }
  } else if (hasComma) {
    var commaCount = (s.match(/,/g) || []).length;
    if (commaCount > 1) {
      s = s.replace(/,/g, "");
    } else {
      var cParts = s.split(',');
      if (cParts[1].length === 3) {
        s = s.replace(/,/g, "");
      } else {
        s = s.replace(",", ".");
      }
    }
  }
  var num = parseFloat(s);
  return isNaN(num) ? 0 : num;
}

/**
 * Helper: Konversi link Google Drive agar langsung bisa tampil sebagai gambar
 */
function convertGoogleDriveUrl_(url) {
  if (!url || typeof url !== 'string') return '';
  var trimmed = url.trim();
  var match = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || trimmed.match(/id=([a-zA-Z0-9_-]+)/);
  if (match && match[1]) {
    return "https://lh3.googleusercontent.com/d/" + match[1];
  }
  return trimmed;
}

/**
 * Helper: Simpan Gambar Produk secara Aman tanpa Melebihi Batas Sel 50.000 Karakter
 */
function saveProductImageSafely_(gambarData, idProduk) {
  if (!gambarData || typeof gambarData !== 'string') return '';
  var trimmed = gambarData.trim();
  
  // Jika Base64 dari galeri/kamera HP, coba simpan ke Google Drive agar hemat sel
  if (trimmed.indexOf('data:image/') === 0) {
    try {
      var folderName = "UD_PUMA_FOTO_MATERIAL";
      var folders = DriveApp.getFoldersByName(folderName);
      var folder = folders.hasNext() ? folders.next() : DriveApp.createFolder(folderName);
      
      var parts = trimmed.split(',');
      var meta = parts[0];
      var base64Content = parts[1];
      var contentType = meta.split(';')[0].replace('data:', '');
      var decoded = Utilities.base64Decode(base64Content);
      var blob = Utilities.newBlob(decoded, contentType, (idProduk || "PROD") + "_" + new Date().getTime() + ".jpg");
      
      var file = folder.createFile(blob);
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      return "https://lh3.googleusercontent.com/d/" + file.getId();
    } catch (driveErr) {
      Logger.log("Drive upload fallback: " + driveErr.message);
      // Jika DriveApp terkendala izin, periksa panjang teks
      if (trimmed.length > 45000) {
        // Potong/kosongkan untuk mencegah crash cell character limit
        return "";
      }
      return trimmed;
    }
  }
  
  return convertGoogleDriveUrl_(trimmed);
}

/**
 * 1. Ambil Seluruh Data Awal Aplikasi (Single Fetch untuk In-Memory Cache Instan)
 */
function getInitialData() {
  try {
    var ss = getSpreadsheet_();

    // Pastikan tabel siap
    var profileSheet = ss.getSheetByName("TokoProfile");
    if (!profileSheet) {
      setupDatabase();
      profileSheet = ss.getSheetByName("TokoProfile");
    }

    // A. Toko Profile
    var profileData = {};
    if (profileSheet && profileSheet.getLastRow() >= 2) {
      var numCols = Math.max(9, profileSheet.getLastColumn());
      var row = profileSheet.getRange(2, 1, 1, numCols).getDisplayValues()[0];
      var rawNamaToko = row[COL_PROFILE.NAMA_TOKO] || "";
      if (!rawNamaToko || rawNamaToko.indexOf("Putra Mandiri") !== -1) {
        rawNamaToko = "UD. PUMA Toko Material Bangunan";
      }
      profileData = {
        id: row[COL_PROFILE.ID] || "STORE-1",
        namaToko: rawNamaToko,
        slogan: row[COL_PROFILE.SLOGAN] || "Solusi Bahan Bangunan Lengkap, Cepat & Terpercaya",
        alamat: row[COL_PROFILE.ALAMAT] || "",
        noTelepon: row[COL_PROFILE.NO_TELEPON] || "",
        rekeningBank: row[COL_PROFILE.REKENING_BANK] || "",
        footerNota: row[COL_PROFILE.FOOTER_NOTA] || "",
        logoToko: row[COL_PROFILE.LOGO_TOKO] || "",
        pinAkses: (row.length > 8 && row[COL_PROFILE.PIN_AKSES]) ? row[COL_PROFILE.PIN_AKSES] : "1234"
      };
    }

    // B. Data Produk
    var produkSheet = ss.getSheetByName("DataProduk");
    var produkList = [];
    if (produkSheet && produkSheet.getLastRow() >= 2) {
      var numProdCols = Math.max(1, produkSheet.getLastColumn());
      var rows = produkSheet.getRange(2, 1, produkSheet.getLastRow() - 1, numProdCols).getDisplayValues();
      var rowsRaw = produkSheet.getRange(2, 1, produkSheet.getLastRow() - 1, numProdCols).getValues();
      produkList = rows.map(function (r, idx) {
        var rawModal = rowsRaw[idx] ? rowsRaw[idx][COL_PRODUK.HARGA_MODAL] : null;
        var rawJual = rowsRaw[idx] ? rowsRaw[idx][COL_PRODUK.HARGA_JUAL] : null;
        var rawStok = rowsRaw[idx] ? rowsRaw[idx][COL_PRODUK.STOK] : null;
        var rawStokMin = rowsRaw[idx] ? rowsRaw[idx][COL_PRODUK.STOK_MIN] : null;
        return {
          idProduk: r[COL_PRODUK.ID_PRODUK],
          namaProduk: r[COL_PRODUK.NAMA_PRODUK],
          kategori: r[COL_PRODUK.KATEGORI],
          satuan: r[COL_PRODUK.SATUAN],
          hargaModal: parseNumber_(typeof rawModal === 'number' ? rawModal : r[COL_PRODUK.HARGA_MODAL]),
          hargaJual: parseNumber_(typeof rawJual === 'number' ? rawJual : r[COL_PRODUK.HARGA_JUAL]),
          stok: parseNumber_(typeof rawStok === 'number' ? rawStok : r[COL_PRODUK.STOK]),
          stokMin: parseNumber_(typeof rawStokMin === 'number' ? rawStokMin : r[COL_PRODUK.STOK_MIN]),
          gambar: r[COL_PRODUK.GAMBAR] || ""
        };
      }).filter(function (p) { return p.idProduk && p.namaProduk; });
    }

    // C. Data Transaksi Terakhir (100 transaksi terbaru)
    var trxSheet = ss.getSheetByName("DataTransaksi");
    var transaksiList = [];
    if (trxSheet && trxSheet.getLastRow() >= 2) {
      var maxRows = Math.min(100, trxSheet.getLastRow() - 1);
      var startRow = Math.max(2, trxSheet.getLastRow() - maxRows + 1);
      var numTrxCols = Math.max(1, trxSheet.getLastColumn());
      var rowsTrx = trxSheet.getRange(startRow, 1, maxRows, numTrxCols).getDisplayValues();
      var rowsTrxRaw = trxSheet.getRange(startRow, 1, maxRows, numTrxCols).getValues();
      transaksiList = rowsTrx.map(function (r, idx) {
        var rawBelanja = rowsTrxRaw[idx] ? rowsTrxRaw[idx][COL_TRANSAKSI.TOTAL_BELANJA] : null;
        var rawDiskon = rowsTrxRaw[idx] ? rowsTrxRaw[idx][COL_TRANSAKSI.DISKON] : null;
        var rawBayar = rowsTrxRaw[idx] ? rowsTrxRaw[idx][COL_TRANSAKSI.TOTAL_BAYAR] : null;
        var rawPiutang = rowsTrxRaw[idx] ? rowsTrxRaw[idx][COL_TRANSAKSI.SISA_PIUTANG] : null;
        return {
          noInvoice: r[COL_TRANSAKSI.NO_INVOICE],
          tanggal: r[COL_TRANSAKSI.TANGGAL],
          namaPelanggan: r[COL_TRANSAKSI.NAMA_PELANGGAN],
          noHpPelanggan: r[COL_TRANSAKSI.NO_HP_PELANGGAN],
          alamatPelanggan: r[COL_TRANSAKSI.ALAMAT_PELANGGAN],
          totalBelanja: parseNumber_(typeof rawBelanja === 'number' ? rawBelanja : r[COL_TRANSAKSI.TOTAL_BELANJA]),
          diskon: parseNumber_(typeof rawDiskon === 'number' ? rawDiskon : r[COL_TRANSAKSI.DISKON]),
          totalBayar: parseNumber_(typeof rawBayar === 'number' ? rawBayar : r[COL_TRANSAKSI.TOTAL_BAYAR]),
          sisaPiutang: parseNumber_(typeof rawPiutang === 'number' ? rawPiutang : r[COL_TRANSAKSI.SISA_PIUTANG]),
          statusBayar: r[COL_TRANSAKSI.STATUS_BAYAR],
          catatan: r[COL_TRANSAKSI.CATATAN] || ""
        };
      }).reverse(); // Yang terbaru di atas
    }

    // D. Detail Transaksi
    var detailSheet = ss.getSheetByName("DetailTransaksi");
    var detailMap = {};
    if (detailSheet && detailSheet.getLastRow() >= 2) {
      var numDetCols = Math.max(1, detailSheet.getLastColumn());
      var rowsDetail = detailSheet.getRange(2, 1, detailSheet.getLastRow() - 1, numDetCols).getDisplayValues();
      var rowsDetailRaw = detailSheet.getRange(2, 1, detailSheet.getLastRow() - 1, numDetCols).getValues();
      rowsDetail.forEach(function (r, idx) {
        var inv = r[COL_DETAIL.NO_INVOICE];
        if (!detailMap[inv]) detailMap[inv] = [];
        var rawQty = rowsDetailRaw[idx] ? rowsDetailRaw[idx][COL_DETAIL.QTY] : null;
        var rawHarga = rowsDetailRaw[idx] ? rowsDetailRaw[idx][COL_DETAIL.HARGA_SATUAN] : null;
        var rawSub = rowsDetailRaw[idx] ? rowsDetailRaw[idx][COL_DETAIL.SUBTOTAL] : null;
        detailMap[inv].push({
          idDetail: r[COL_DETAIL.ID_DETAIL],
          idProduk: r[COL_DETAIL.ID_PRODUK],
          namaProduk: r[COL_DETAIL.NAMA_PRODUK],
          satuan: r[COL_DETAIL.SATUAN],
          qty: parseNumber_(typeof rawQty === 'number' ? rawQty : r[COL_DETAIL.QTY]),
          hargaSatuan: parseNumber_(typeof rawHarga === 'number' ? rawHarga : r[COL_DETAIL.HARGA_SATUAN]),
          subtotal: parseNumber_(typeof rawSub === 'number' ? rawSub : r[COL_DETAIL.SUBTOTAL])
        });
      });
    }

    // E. Buku Kas Terakhir
    var kasSheet = ss.getSheetByName("BukuKas");
    var kasList = [];
    if (kasSheet && kasSheet.getLastRow() >= 2) {
      var maxKas = Math.min(100, kasSheet.getLastRow() - 1);
      var startKas = Math.max(2, kasSheet.getLastRow() - maxKas + 1);
      var numKasCols = Math.max(1, kasSheet.getLastColumn());
      var rowsKas = kasSheet.getRange(startKas, 1, maxKas, numKasCols).getDisplayValues();
      var rowsKasRaw = kasSheet.getRange(startKas, 1, maxKas, numKasCols).getValues();
      kasList = rowsKas.map(function (r, idx) {
        var rawNominal = rowsKasRaw[idx] ? rowsKasRaw[idx][COL_KAS.NOMINAL] : null;
        return {
          idKas: r[COL_KAS.ID_KAS],
          tanggal: r[COL_KAS.TANGGAL],
          jenisKas: r[COL_KAS.JENIS_KAS],
          kategori: r[COL_KAS.KATEGORI],
          nominal: parseNumber_(typeof rawNominal === 'number' ? rawNominal : r[COL_KAS.NOMINAL]),
          keterangan: r[COL_KAS.KETERANGAN],
          refNoInvoice: r[COL_KAS.REF_NO_INVOICE]
        };
      }).reverse();
    }

    return {
      success: true,
      profile: profileData,
      produk: produkList,
      transaksi: transaksiList,
      detailMap: detailMap,
      kas: kasList
    };
  } catch (err) {
    Logger.log("Error getInitialData: " + err.message);
    return { success: false, error: err.message };
  }
}

/**
 * 2. Generator ID Sekuensial dengan Penguncian (Anti-Tabrakan Multi-User)
 */
function generateSequentialId_(sheet, prefix, colIndex) {
  var now = new Date();
  var yyyymm = Utilities.formatDate(now, "Asia/Jakarta", "yyyyMM");
  var fullPrefix = prefix + "-" + yyyymm + "-";

  var maxSeq = 0;
  if (sheet && sheet.getLastRow() >= 2) {
    var col = Math.min(colIndex + 1, sheet.getLastColumn());
    var vals = sheet.getRange(2, col, sheet.getLastRow() - 1, 1).getDisplayValues();
    vals.forEach(function (r) {
      var code = r[0];
      if (code && code.indexOf(fullPrefix) === 0) {
        var numPart = parseInt(code.substring(fullPrefix.length), 10);
        if (!isNaN(numPart) && numPart > maxSeq) {
          maxSeq = numPart;
        }
      }
    });
  }

  var nextSeq = maxSeq + 1;
  var padded = ("000" + nextSeq).slice(-3);
  return fullPrefix + padded;
}

/**
 * 3. Simpan Transaksi Penjualan Kasir (POS) & Update Stok & Update Kas
 */
function saveTransaction(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(15000); // Kunci selama proses mutasi database
  } catch (e) {
    return { success: false, error: "Server sedang sibuk memproses transaksi lain. Silakan coba 3 detik lagi." };
  }

  try {
    var ss = getSpreadsheet_();
    var trxSheet = ss.getSheetByName("DataTransaksi");
    var detailSheet = ss.getSheetByName("DetailTransaksi");
    var produkSheet = ss.getSheetByName("DataProduk");
    var kasSheet = ss.getSheetByName("BukuKas");

    // Auto-recovery jika tabel belum terbentuk sempurna
    if (!trxSheet || !detailSheet || !produkSheet || !kasSheet) {
      setupDatabase();
      trxSheet = ss.getSheetByName("DataTransaksi");
      detailSheet = ss.getSheetByName("DetailTransaksi");
      produkSheet = ss.getSheetByName("DataProduk");
      kasSheet = ss.getSheetByName("BukuKas");
    }

    if (!payload.items || payload.items.length === 0) {
      return { success: false, error: "Keranjang belanja kosong! Tambahkan produk terlebih dahulu." };
    }

    // A. Generate No Invoice Sekuensial
    var noInvoice = generateSequentialId_(trxSheet, "INV", COL_TRANSAKSI.NO_INVOICE);
    var tanggal = getNowFormatted_();

    var totalBelanja = parseNumber_(payload.totalBelanja);
    var diskon = parseNumber_(payload.diskon);
    var totalBayar = parseNumber_(payload.totalBayar);
    var sisaPiutang = parseNumber_(payload.sisaPiutang);
    var statusBayar = payload.statusBayar || "Cash";

    // B. Catat Header Transaksi
    trxSheet.appendRow([
      noInvoice,
      tanggal,
      payload.namaPelanggan || "Pelanggan Umum",
      payload.noHpPelanggan || "-",
      payload.alamatPelanggan || "-",
      totalBelanja,
      diskon,
      totalBayar,
      sisaPiutang,
      statusBayar,
      payload.catatan || ""
    ]);

    // C. Catat Detail Item Transaksi
    var itemDetails = [];
    payload.items.forEach(function (item, idx) {
      var idDetail = "DET-" + noInvoice.replace("INV-", "") + "-" + (idx + 1);
      var qty = parseNumber_(item.qty);
      var harga = parseNumber_(item.hargaJual);
      var subtotal = qty * harga;

      detailSheet.appendRow([
        idDetail,
        noInvoice,
        item.idProduk,
        item.namaProduk,
        item.satuan,
        qty,
        harga,
        subtotal
      ]);

      itemDetails.push({
        idDetail: idDetail,
        noInvoice: noInvoice,
        idProduk: item.idProduk,
        namaProduk: item.namaProduk,
        satuan: item.satuan,
        qty: qty,
        hargaSatuan: harga,
        subtotal: subtotal
      });
    });

    // D. Potong Stok Material di DataProduk (Aman dari perbedaan jumlah kolom)
    if (produkSheet && produkSheet.getLastRow() >= 2) {
      var lastCol = Math.max(1, produkSheet.getLastColumn());
      var prodValues = produkSheet.getRange(2, 1, produkSheet.getLastRow() - 1, lastCol).getValues();
      var idCol = Math.min(COL_PRODUK.ID_PRODUK, lastCol - 1);
      var stokCol = Math.min(COL_PRODUK.STOK, lastCol - 1);

      for (var p = 0; p < prodValues.length; p++) {
        var pid = String(prodValues[p][idCol]).trim();
        for (var i = 0; i < payload.items.length; i++) {
          if (String(payload.items[i].idProduk).trim() === pid) {
            var currentStok = parseNumber_(prodValues[p][stokCol]);
            var buyQty = parseNumber_(payload.items[i].qty);
            var newStok = Math.max(0, currentStok - buyQty);
            produkSheet.getRange(p + 2, stokCol + 1).setValue(newStok);
            break;
          }
        }
      }
    }

    // E. Catat Kas Masuk jika ada uang diterima (Cash / Transfer / DP)
    // Status "Cash" dan "Transfer" dianggap pembayaran lunas penuh
    // Status "DP" hanya mencatat nominal uang muka yang diterima
    // Status "Tempo" tidak mencatat kas (piutang murni, belum ada uang masuk)
    if (totalBayar > 0 && kasSheet) {
      var idKas = generateSequentialId_(kasSheet, "KAS", COL_KAS.ID_KAS);
      var metodePay = statusBayar; // Cash / Transfer / DP
      var keteranganKas = "Pembayaran " + metodePay + " Faktur " + noInvoice + " (" + (payload.namaPelanggan || "Umum") + ")";
      if (payload.catatan && payload.catatan.trim()) {
        keteranganKas += " — " + payload.catatan.trim();
      }
      var kasRow = [
        idKas,
        tanggal,
        "Masuk",
        "Penjualan Kasir",
        totalBayar,
        keteranganKas,
        noInvoice
      ];
      kasSheet.appendRow(kasRow);
      // Format baris baru agar rapi (currency, border)
      formatNewKasRow_(kasSheet, kasSheet.getLastRow());
    }

    // F. Format baris transaksi baru agar rapi di Google Sheets
    formatNewTrxRow_(trxSheet, trxSheet.getLastRow());

    SpreadsheetApp.flush();

    var savedTransaction = {
      noInvoice: noInvoice,
      tanggal: tanggal,
      namaPelanggan: payload.namaPelanggan || "Pelanggan Umum",
      noHpPelanggan: payload.noHpPelanggan || "-",
      alamatPelanggan: payload.alamatPelanggan || "-",
      totalBelanja: totalBelanja,
      diskon: diskon,
      totalBayar: totalBayar,
      sisaPiutang: sisaPiutang,
      statusBayar: statusBayar,
      catatan: payload.catatan || ""
    };

    return {
      success: true,
      message: "Transaksi " + noInvoice + " berhasil diproses dan disimpan!",
      invoice: savedTransaction,
      items: itemDetails
    };
  } catch (err) {
    Logger.log("Error saveTransaction: " + err.message);
    return { success: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * 4. Catat Mutasi Kas Manual (Modal Masuk, Biaya Operasional, Solar, Gaji, dll)
 */
function saveKasEntry(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, error: "Server sibuk. Silakan coba sesaat lagi." };
  }

  try {
    var ss = getSpreadsheet_();
    var kasSheet = ss.getSheetByName("BukuKas");
    var idKas = generateSequentialId_(kasSheet, "KAS", COL_KAS.ID_KAS);
    var tanggal = payload.tanggal || getNowFormatted_();
    var nominal = parseNumber_(payload.nominal);

    if (nominal <= 0) {
      return { success: false, error: "Nominal kas harus lebih besar dari 0!" };
    }

    kasSheet.appendRow([
      idKas,
      tanggal,
      payload.jenisKas || "Masuk",
      payload.kategori || "Lainnya",
      nominal,
      payload.keterangan || "-",
      payload.refNoInvoice || "-"
    ]);

    // Jika ini adalah pelunasan piutang invoice, update status di DataTransaksi
    if (payload.refNoInvoice && payload.refNoInvoice.indexOf("INV-") === 0) {
      var trxSheet = ss.getSheetByName("DataTransaksi");
      if (trxSheet.getLastRow() >= 2) {
        var trxs = trxSheet.getRange(2, 1, trxSheet.getLastRow() - 1, 11).getValues();
        for (var t = 0; t < trxs.length; t++) {
          if (trxs[t][COL_TRANSAKSI.NO_INVOICE] === payload.refNoInvoice) {
            var curBayar = parseNumber_(trxs[t][COL_TRANSAKSI.TOTAL_BAYAR]);
            var curPiutang = parseNumber_(trxs[t][COL_TRANSAKSI.SISA_PIUTANG]);
            var newBayar = curBayar + nominal;
            var newPiutang = Math.max(0, curPiutang - nominal);
            // BUG FIX: Status "Lunas" HANYA jika piutang benar-benar 0 (bukan hanya DP)
            // "Cash" dan "Transfer" juga dianggap lunas
            var newStatus = (newPiutang === 0) ? "Cash" : "DP";

            trxSheet.getRange(t + 2, COL_TRANSAKSI.TOTAL_BAYAR + 1).setValue(newBayar);
            trxSheet.getRange(t + 2, COL_TRANSAKSI.SISA_PIUTANG + 1).setValue(newPiutang);
            trxSheet.getRange(t + 2, COL_TRANSAKSI.STATUS_BAYAR + 1).setValue(newStatus);
            // Format baris yang diupdate
            formatNewTrxRow_(trxSheet, t + 2);
            break;
          }
        }
      }
    }

    SpreadsheetApp.flush();

    var entry = {
      idKas: idKas,
      tanggal: tanggal,
      jenisKas: payload.jenisKas || "Masuk",
      kategori: payload.kategori || "Lainnya",
      nominal: nominal,
      keterangan: payload.keterangan || "-",
      refNoInvoice: payload.refNoInvoice || "-"
    };

    return { success: true, message: "Catatan kas berhasil disimpan!", entry: entry };
  } catch (err) {
    return { success: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * 5. Manajemen Produk Material (Tambah / Edit / Hapus)
 */
function saveProduct(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, error: "Server sibuk." };
  }

  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("DataProduk");

    var isEdit = !!payload.idProduk;
    var idProduk = payload.idProduk;

    if (!isEdit) {
      // Auto ID Produk sekuensial PRD-001, PRD-002 dst
      var maxSeq = 0;
      if (sheet.getLastRow() >= 2) {
        var vals = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getDisplayValues();
        vals.forEach(function (r) {
          var code = r[0];
          if (code && code.indexOf("PRD-") === 0) {
            var n = parseInt(code.substring(4), 10);
            if (!isNaN(n) && n > maxSeq) maxSeq = n;
          }
        });
      }
      idProduk = "PRD-" + ("000" + (maxSeq + 1)).slice(-3);
      var safeGambar = saveProductImageSafely_(payload.gambar, idProduk);

      sheet.appendRow([
        idProduk,
        payload.namaProduk,
        payload.kategori || "Lainnya",
        payload.satuan || "Pcs",
        parseNumber_(payload.hargaModal),
        parseNumber_(payload.hargaJual),
        parseNumber_(payload.stok),
        parseNumber_(payload.stokMin || 5),
        safeGambar
      ]);
    } else {
      // Edit baris yang ada
      if (sheet.getLastRow() < 2) {
        return { success: false, error: "Tabel data produk masih kosong." };
      }
      var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 9).getValues();
      var foundRow = -1;
      for (var i = 0; i < rows.length; i++) {
        if (rows[i][COL_PRODUK.ID_PRODUK] === idProduk) {
          foundRow = i + 2;
          break;
        }
      }

      if (foundRow === -1) {
        return { success: false, error: "Produk dengan ID " + idProduk + " tidak ditemukan." };
      }

      var safeGambar = saveProductImageSafely_(payload.gambar, idProduk);

      sheet.getRange(foundRow, 1, 1, 9).setValues([[
        idProduk,
        payload.namaProduk,
        payload.kategori || "Lainnya",
        payload.satuan || "Pcs",
        parseNumber_(payload.hargaModal),
        parseNumber_(payload.hargaJual),
        parseNumber_(payload.stok),
        parseNumber_(payload.stokMin || 5),
        safeGambar
      ]]);
    }

    SpreadsheetApp.flush();
    return {
      success: true,
      message: "Data produk berhasil disimpan!",
      product: {
        idProduk: idProduk,
        namaProduk: payload.namaProduk,
        kategori: payload.kategori,
        satuan: payload.satuan,
        hargaModal: parseNumber_(payload.hargaModal),
        hargaJual: parseNumber_(payload.hargaJual),
        stok: parseNumber_(payload.stok),
        stokMin: parseNumber_(payload.stokMin),
        gambar: safeGambar
      }
    };
  } catch (err) {
    return { success: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * Hapus Produk
 */
function deleteProduct(idProduk) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, error: "Server sibuk." };
  }

  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("DataProduk");
    if (sheet.getLastRow() < 2) return { success: false, error: "Tabel kosong." };

    var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 1).getValues();
    var targetRow = -1;
    for (var i = 0; i < rows.length; i++) {
      if (rows[i][0] === idProduk) {
        targetRow = i + 2;
        break;
      }
    }

    if (targetRow === -1) {
      return { success: false, error: "Produk tidak ditemukan." };
    }

    sheet.deleteRow(targetRow);
    SpreadsheetApp.flush();
    return { success: true, message: "Produk " + idProduk + " berhasil dihapus." };
  } catch (err) {
    return { success: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

/**
 * 6. Update Pengaturan Identitas Toko (UD. PUMA)
 */
function updateTokoProfile(payload) {
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("TokoProfile");
    if (!sheet) {
      setupDatabase();
      sheet = ss.getSheetByName("TokoProfile");
    }

    var currentPin = "1234";
    if (sheet.getLastRow() >= 2 && sheet.getLastColumn() >= 9) {
      currentPin = sheet.getRange(2, 9).getDisplayValue() || "1234";
    }
    if (payload.pinAkses) {
      currentPin = String(payload.pinAkses).trim();
    }

    var safeNamaToko = payload.namaToko || "UD. PUMA Toko Material Bangunan";
    if (!safeNamaToko || safeNamaToko.indexOf("Putra Mandiri") !== -1) {
      safeNamaToko = "UD. PUMA Toko Material Bangunan";
    }

    var rowValues = [
      "STORE-1",
      safeNamaToko,
      payload.slogan || "",
      payload.alamat || "",
      payload.noTelepon || "",
      payload.rekeningBank || "",
      payload.footerNota || "",
      saveProductImageSafely_(payload.logoToko || "", "STORE_LOGO"),
      currentPin
    ];

    if (sheet.getLastRow() < 2) {
      sheet.appendRow(rowValues);
    } else {
      sheet.getRange(2, 1, 1, 9).setValues([rowValues]);
    }

    SpreadsheetApp.flush();
    return { success: true, message: "Profil toko UD. PUMA berhasil diperbarui!", profile: payload };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ============================================================================
// UPDATE TRANSAKSI (Edit Status Bayar, Nominal, Sisa Piutang, Catatan)
// ============================================================================
function updateTransaksi(payload) {
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("DataTransaksi");
    if (!sheet) return { success: false, error: "Sheet DataTransaksi tidak ditemukan." };

    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][COL_TRANSAKSI.NO_INVOICE] === payload.noInvoice) {
        if (payload.totalBelanja !== undefined) {
          sheet.getRange(i + 1, COL_TRANSAKSI.TOTAL_BELANJA + 1).setValue(parseNumber_(payload.totalBelanja));
        }
        if (payload.diskon !== undefined) {
          sheet.getRange(i + 1, COL_TRANSAKSI.DISKON + 1).setValue(parseNumber_(payload.diskon));
        }
        sheet.getRange(i + 1, COL_TRANSAKSI.TOTAL_BAYAR + 1).setValue(parseNumber_(payload.totalBayar));
        sheet.getRange(i + 1, COL_TRANSAKSI.SISA_PIUTANG + 1).setValue(parseNumber_(payload.sisaPiutang));
        sheet.getRange(i + 1, COL_TRANSAKSI.STATUS_BAYAR + 1).setValue(payload.statusBayar);
        if (payload.catatan !== undefined) {
          sheet.getRange(i + 1, COL_TRANSAKSI.CATATAN + 1).setValue(payload.catatan);
        }
        SpreadsheetApp.flush();
        return { success: true, message: "Faktur " + payload.noInvoice + " berhasil diperbarui." };
      }
    }
    return { success: false, error: "No. Invoice tidak ditemukan: " + payload.noInvoice };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ============================================================================
// UPDATE KAS ENTRY (Edit entri buku kas)
// ============================================================================
function updateKasEntry(payload) {
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("BukuKas");
    if (!sheet) return { success: false, error: "Sheet BukuKas tidak ditemukan." };

    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][COL_KAS.ID_KAS] === payload.idKas) {
        sheet.getRange(i + 1, COL_KAS.JENIS_KAS + 1).setValue(payload.jenisKas);
        sheet.getRange(i + 1, COL_KAS.KATEGORI + 1).setValue(payload.kategori);
        sheet.getRange(i + 1, COL_KAS.NOMINAL + 1).setValue(payload.nominal);
        sheet.getRange(i + 1, COL_KAS.KETERANGAN + 1).setValue(payload.keterangan);
        sheet.getRange(i + 1, COL_KAS.REF_NO_INVOICE + 1).setValue(payload.refNoInvoice || "-");
        SpreadsheetApp.flush();
        return { success: true, message: "Entri kas " + payload.idKas + " berhasil diperbarui." };
      }
    }
    return { success: false, error: "ID Kas tidak ditemukan: " + payload.idKas };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ============================================================================
// DELETE KAS ENTRY (Hapus entri buku kas)
// ============================================================================
function deleteKasEntry(idKas) {
  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("BukuKas");
    if (!sheet) return { success: false, error: "Sheet BukuKas tidak ditemukan." };

    var lock = LockService.getScriptLock();
    lock.tryLock(10000);

    var data = sheet.getDataRange().getValues();
    for (var i = 1; i < data.length; i++) {
      if (data[i][COL_KAS.ID_KAS] === idKas) {
        sheet.deleteRow(i + 1);
        SpreadsheetApp.flush();
        lock.releaseLock();
        return { success: true, message: "Entri kas " + idKas + " berhasil dihapus." };
      }
    }

    lock.releaseLock();
    return { success: false, error: "ID Kas tidak ditemukan: " + idKas };
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ============================================================================
// QUICK UPDATE STOCK (Ubah Stok Langsung dari Web App)
// ============================================================================
function quickUpdateStock(payload) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
  } catch (e) {
    return { success: false, error: "Server sibuk memproses data lain. Silakan coba 3 detik lagi." };
  }

  try {
    var ss = getSpreadsheet_();
    var sheet = ss.getSheetByName("DataProduk");
    if (!sheet) return { success: false, error: "Sheet DataProduk tidak ditemukan." };

    var idProduk = String(payload.idProduk || "").trim();
    var newStok = parseNumber_(payload.newStok);

    if (!idProduk) return { success: false, error: "ID Produk tidak valid." };

    var lastRow = sheet.getLastRow();
    var lastCol = sheet.getLastColumn();
    if (lastRow < 2) return { success: false, error: "Data produk di database kosong." };

    var idCol = Math.min(COL_PRODUK.ID_PRODUK, lastCol - 1);
    var stokCol = Math.min(COL_PRODUK.STOK, lastCol - 1);
    var rows = sheet.getRange(2, 1, lastRow - 1, lastCol).getValues();

    var found = false;
    for (var i = 0; i < rows.length; i++) {
      if (String(rows[i][idCol]).trim() === idProduk) {
        sheet.getRange(i + 2, stokCol + 1).setValue(newStok);
        found = true;
        break;
      }
    }

    if (!found) return { success: false, error: "Produk dengan ID " + idProduk + " tidak ditemukan." };

    SpreadsheetApp.flush();
    return { success: true, message: "Stok produk berhasil diperbarui!", idProduk: idProduk, newStok: newStok };
  } catch (err) {
    return { success: false, error: err.message };
  } finally {
    lock.releaseLock();
  }
}

// ============================================================================
// FORMAT ALL SHEETS (Rapikan Tampilan Seluruh Tabel Google Sheets)
// ============================================================================
function formatAllSheets() {
  try {
    return setupDatabase();
  } catch (err) {
    return { success: false, error: err.message };
  }
}

// ============================================================================
// HELPER: Format Baris Transaksi Baru agar Rapi di Google Sheets
// (Dipanggil setelah appendRow di saveTransaction)
// ============================================================================
function formatNewTrxRow_(sheet, rowNum) {
  try {
    if (!sheet || rowNum < 2) return;
    var lastCol = sheet.getLastColumn();
    var range = sheet.getRange(rowNum, 1, 1, lastCol);

    // Border tipis seluruh baris
    range.setBorder(true, true, true, true, true, true, '#CBD5E1',
      SpreadsheetApp.BorderStyle.SOLID);

    // Zebra striping: baris genap = sedikit abu
    if (rowNum % 2 === 0) {
      range.setBackground('#F8FAFC');
    } else {
      range.setBackground('#FFFFFF');
    }

    // Format currency (kolom totalBelanja, diskon, totalBayar, sisaPiutang)
    var currencyCols = [
      COL_TRANSAKSI.TOTAL_BELANJA + 1,
      COL_TRANSAKSI.DISKON + 1,
      COL_TRANSAKSI.TOTAL_BAYAR + 1,
      COL_TRANSAKSI.SISA_PIUTANG + 1
    ];
    currencyCols.forEach(function(c) {
      if (c <= lastCol) {
        sheet.getRange(rowNum, c).setNumberFormat('Rp #,##0');
      }
    });

    // Warna badge status bayar (kolom STATUS_BAYAR)
    var statusCol = COL_TRANSAKSI.STATUS_BAYAR + 1;
    if (statusCol <= lastCol) {
      var statusCell = sheet.getRange(rowNum, statusCol);
      var statusVal = statusCell.getDisplayValue();
      if (statusVal === 'Cash' || statusVal === 'Lunas') {
        statusCell.setBackground('#DCFCE7').setFontColor('#166534');
      } else if (statusVal === 'Transfer') {
        statusCell.setBackground('#DBEAFE').setFontColor('#1D4ED8');
      } else if (statusVal === 'DP') {
        statusCell.setBackground('#FEF9C3').setFontColor('#854D0E');
      } else if (statusVal === 'Tempo') {
        statusCell.setBackground('#FEE2E2').setFontColor('#991B1B');
      }
      statusCell.setHorizontalAlignment('center').setFontWeight('bold');
    }

    // Freeze header baris 1 jika belum
    if (sheet.getFrozenRows() < 1) {
      sheet.setFrozenRows(1);
    }

  } catch (e) {
    Logger.log('formatNewTrxRow_ error: ' + e.message);
  }
}

// ============================================================================
// HELPER: Format Baris Kas Baru agar Rapi di Google Sheets
// ============================================================================
function formatNewKasRow_(sheet, rowNum) {
  try {
    if (!sheet || rowNum < 2) return;
    var lastCol = sheet.getLastColumn();
    var range = sheet.getRange(rowNum, 1, 1, lastCol);

    // Border dan zebra
    range.setBorder(true, true, true, true, true, true, '#CBD5E1',
      SpreadsheetApp.BorderStyle.SOLID);
    if (rowNum % 2 === 0) {
      range.setBackground('#F8FAFC');
    } else {
      range.setBackground('#FFFFFF');
    }

    // Format currency kolom nominal
    var nomCol = COL_KAS.NOMINAL + 1;
    if (nomCol <= lastCol) {
      sheet.getRange(rowNum, nomCol).setNumberFormat('Rp #,##0');
    }

    // Warna jenis kas (Masuk=hijau / Keluar=merah)
    var jenisCol = COL_KAS.JENIS_KAS + 1;
    if (jenisCol <= lastCol) {
      var jenisCell = sheet.getRange(rowNum, jenisCol);
      var jenisVal = jenisCell.getDisplayValue();
      if (jenisVal === 'Masuk') {
        jenisCell.setBackground('#DCFCE7').setFontColor('#166534');
      } else {
        jenisCell.setBackground('#FEE2E2').setFontColor('#991B1B');
      }
      jenisCell.setHorizontalAlignment('center').setFontWeight('bold');
    }

    if (sheet.getFrozenRows() < 1) {
      sheet.setFrozenRows(1);
    }
  } catch (e) {
    Logger.log('formatNewKasRow_ error: ' + e.message);
  }
}



