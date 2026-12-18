/**
 * ============================================================================
 * ZettBOT v4.1 - SETUP & SAFE MIGRATION DATABASE
 * APLIKASI KEUANGAN, KASIR (POS), & INVOICE MATERIAL "UD. PUMA"
 * ============================================================================
 * 
 * Aturan Baku:
 * 1. Nama tab spreadsheet DILARANG menggunakan underscore (_).
 * 2. Idempoten: aman dijalankan berulang kali tanpa merusak data lama.
 * 3. Kolom baru selalu ditambahkan di posisi paling kanan (Safe Migration).
 * 4. Tampilan tabel super rapi (anti-meluber, borders, format mata uang, zebra striping).
 */

function onOpen() {
  try {
    SpreadsheetApp.getUi()
      .createMenu("UD. PUMA")
      .addItem("Rapikan Tampilan Tabel Spreadsheet", "setupDatabase")
      .addItem("Sinkronisasi Nama Toko ke UD. PUMA", "fixStoreNameToPuma")
      .addToUi();
  } catch (e) {}
}

function setupDatabase() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error("Jalankan script ini di dalam Google Sheets aktif!");
  }

  // 1. Skema Definisi Tab & Header Baku
  var schemas = [
    {
      name: "TokoProfile",
      headers: ["ID", "Nama Toko", "Slogan", "Alamat", "No Telepon", "Rekening Bank", "Footer Nota", "Logo Toko", "PIN Akses"],
      seedData: [
        [
          "STORE-1",
          "UD. PUMA Toko Material Bangunan",
          "Solusi Bahan Bangunan Lengkap, Cepat & Terpercaya",
          "Jl. Raya Industri Bangunan No. 88, Sidoarjo",
          "081234567890",
          "BCA: 123-456-7890 a.n UD PUMA",
          "Barang yang sudah dibeli tidak dapat ditukar kecuali ada perjanjian khusus. Invoice ini adalah bukti sah transaksi dan pembayaran.",
          "https://images.unsplash.com/photo-1541888946425-d0fbb1861593?w=200&auto=format&fit=crop&q=80",
          "1234"
        ]
      ]
    },
    {
      name: "DataProduk",
      headers: ["ID Produk", "Nama Produk", "Kategori", "Satuan", "Harga Modal", "Harga Jual", "Stok", "Stok Min", "Gambar"],
      seedData: [
        ["PRD-001", "Batako Press Semen (10x20x40 cm)", "Batako", "Pcs", 2800, 3500, 1500, 200, "https://images.unsplash.com/photo-1590069261209-f8e9b8642343?w=400&auto=format&fit=crop&q=80"],
        ["PRD-002", "Buis Beton Dia. 60cm x 100cm (Bulat)", "Buis Beton", "Pcs", 85000, 110000, 80, 15, "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?w=400&auto=format&fit=crop&q=80"],
        ["PRD-003", "Buis Beton Dia. 80cm x 100cm (Bulat)", "Buis Beton", "Pcs", 135000, 165000, 50, 10, "https://images.unsplash.com/photo-1541888946425-d0fbb1861593?w=400&auto=format&fit=crop&q=80"],
        ["PRD-004", "Buis Beton Belah Saluran U-40 (1m)", "Buis Beton", "Pcs", 55000, 70000, 120, 20, "https://images.unsplash.com/photo-1585338107529-13afc5f02586?w=400&auto=format&fit=crop&q=80"],
        ["PRD-005", "Paving Block Model Bata Abu 6cm K-300", "Paving Block", "M2", 55000, 68000, 350, 50, "https://images.unsplash.com/photo-1504917599217-d4dc5ebe6122?w=400&auto=format&fit=crop&q=80"],
        ["PRD-006", "Paving Block Segi Enam (Hexagon) 6cm", "Paving Block", "M2", 62000, 75000, 200, 40, "https://images.unsplash.com/photo-1535813547-99c456a41d4a?w=400&auto=format&fit=crop&q=80"],
        ["PRD-007", "Roster Beton Minimalis 20x20cm Silang", "Roster Beton", "Pcs", 14000, 18500, 450, 50, "https://images.unsplash.com/photo-1562259949-e8e7689d7828?w=400&auto=format&fit=crop&q=80"],
        ["PRD-008", "Pathok Batas Tanah BPN Bertulang (1m)", "Pathok BPN", "Batang", 30000, 40000, 180, 25, "https://images.unsplash.com/photo-1542013936693-884638332954?w=400&auto=format&fit=crop&q=80"],
        ["PRD-009", "Pasir Pasang Ayak Super (1 Truk)", "Pasir & Abu Batu", "Truk", 1350000, 1600000, 15, 2, "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=400&auto=format&fit=crop&q=80"],
        ["PRD-010", "Abu Batu Halus Paving (1 Colt)", "Pasir & Abu Batu", "Colt", 380000, 480000, 25, 3, "https://images.unsplash.com/photo-1589939705384-5185137a7f0f?w=400&auto=format&fit=crop&q=80"],
        ["PRD-011", "Jasa Desain Arsitektur Bangunan & RAB", "Jasa & Layanan", "Paket", 1500000, 2500000, 999, 10, "https://images.unsplash.com/photo-1503387762-592deb58ef4e?w=400&auto=format&fit=crop&q=80"],
        ["PRD-012", "Jasa Pemasangan Paving Block (Tenaga)", "Jasa & Layanan", "M2", 22000, 30000, 999, 20, "https://images.unsplash.com/photo-1581783342308-f792dbdd27c5?w=400&auto=format&fit=crop&q=80"]
      ]
    },
    {
      name: "DataTransaksi",
      headers: ["No Invoice", "Tanggal", "Nama Pelanggan", "No HP Pelanggan", "Alamat Pelanggan", "Total Belanja", "Diskon", "Total Bayar", "Sisa Piutang", "Status Bayar", "Catatan"],
      seedData: [
        [
          "INV-202611-001",
          "2026-11-05 09:15:00",
          "Bpk. Hendra (Proyek Ruko Blok A)",
          "081298765432",
          "Jl. Mawar Indah No. 12, Sidoarjo",
          3340000,
          40000,
          3300000,
          0,
          "Cash",
          "Kirim langsung pagi ini pakai Colt Diesel"
        ],
        [
          "INV-202611-002",
          "2026-11-05 10:45:00",
          "Ibu Siti Rahma",
          "085612348765",
          "Perum Graha Asri Blok C4",
          850000,
          0,
          500000,
          350000,
          "DP",
          "Sisa Rp 350.000 dilunasi saat barang sampai di lokasi"
        ]
      ]
    },
    {
      name: "DetailTransaksi",
      headers: ["ID Detail", "No Invoice", "ID Produk", "Nama Produk", "Satuan", "Qty", "Harga Satuan", "Subtotal"],
      seedData: [
        ["DET-202611-001-1", "INV-202611-001", "PRD-002", "Buis Beton Dia. 60cm x 100cm (Bulat)", "Pcs", 10, 110000, 1100000],
        ["DET-202611-001-2", "INV-202611-001", "PRD-005", "Paving Block Model Bata Abu 6cm K-300", "M2", 25, 68000, 1700000],
        ["DET-202611-001-3", "INV-202611-001", "PRD-001", "Batako Press Semen (10x20x40 cm)", "Pcs", 150, 3500, 525000],
        ["DET-202611-002-1", "INV-202611-002", "PRD-008", "Pathok Batas Tanah BPN Bertulang (1m)", "Batang", 10, 40000, 400000],
        ["DET-202611-002-2", "INV-202611-002", "PRD-010", "Abu Batu Halus Paving (1 Colt)", "Colt", 1, 480000, 480000]
      ]
    },
    {
      name: "BukuKas",
      headers: ["ID Kas", "Tanggal", "Jenis Kas", "Kategori", "Nominal", "Keterangan", "Ref No Invoice"],
      seedData: [
        ["KAS-202611-001", "2026-11-01 08:00:00", "Masuk", "Modal Awal", 50000000, "Saldo Modal Awal Operasional UD. PUMA", "-"],
        ["KAS-202611-002", "2026-11-02 10:30:00", "Keluar", "Belanja Material", 12500000, "Bahan Baku Semen & Pasir Cor Produksi Buis Beton & Paving", "-"],
        ["KAS-202611-003", "2026-11-03 14:00:00", "Keluar", "Operasional & Solar", 350000, "BBM Solar Armada Truk Pengiriman Buis Beton", "-"],
        ["KAS-202611-004", "2026-11-05 09:15:00", "Masuk", "Penjualan Kasir", 3300000, "Pembayaran Faktur INV-202611-001 (Bpk. Hendra)", "INV-202611-001"],
        ["KAS-202611-005", "2026-11-05 10:45:00", "Masuk", "Penjualan Kasir", 500000, "Pembayaran DP Faktur INV-202611-002 (Ibu Siti Rahma)", "INV-202611-002"]
      ]
    }
  ];

  // 2. Eksekusi Safe Migration per Tab
  schemas.forEach(function (schema) {
    var sheet = ss.getSheetByName(schema.name);

    if (!sheet) {
      // Buat tab baru jika belum ada
      sheet = ss.insertSheet(schema.name);
      sheet.appendRow(schema.headers);

      // Masukkan sample seed data
      if (schema.seedData && schema.seedData.length > 0) {
        schema.seedData.forEach(function (row) {
          sheet.appendRow(row);
        });
      }
    } else {
      // Tab sudah ada: Cek Safe Migration (tambahkan kolom baru di kanan jika ada header baru)
      var currentHeaders = sheet.getRange(1, 1, 1, Math.max(1, sheet.getLastColumn())).getValues()[0];
      var headersToAdd = [];

      schema.headers.forEach(function (h) {
        if (currentHeaders.indexOf(h) === -1) {
          headersToAdd.push(h);
        }
      });

      if (headersToAdd.length > 0) {
        var startCol = sheet.getLastColumn() + 1;
        var addRange = sheet.getRange(1, startCol, 1, headersToAdd.length);
        addRange.setValues([headersToAdd]);
      }

      // Jika sheet masih kosong (hanya header atau tanpa data), isi seedData
      if (sheet.getLastRow() <= 1 && schema.seedData && schema.seedData.length > 0) {
        schema.seedData.forEach(function (row) {
          sheet.appendRow(row);
        });
      } else if (schema.name === "TokoProfile" && sheet.getLastRow() >= 2) {
        // Sanitasi Nama Toko: pastikan bukan nama lama / Putra Mandiri
        var currentName = sheet.getRange(2, 2).getDisplayValue() || "";
        if (!currentName || currentName.indexOf("Putra Mandiri") !== -1) {
          sheet.getRange(2, 2).setValue("UD. PUMA Toko Material Bangunan");
        }
      }
    }

    // 3. Format Tabel Super Rapi (Anti-Meluber, Borders, Number Formats)
    formatSheetTable_(sheet, schema.name);
  });

  // Hapus tab bawaan "Sheet1" jika masih kosong
  var defaultSheet = ss.getSheetByName("Sheet1");
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    try {
      ss.deleteSheet(defaultSheet);
    } catch (e) {}
  }

  SpreadsheetApp.flush();
  Logger.log("Safe Migration database UD. PUMA berhasil disiapkan & diformat rapi!");
  return { success: true, message: "Database dan tabel UD. PUMA berhasil disiapkan & diformat rapi!" };
}

/**
 * Format Lembar Kerja Menjadi Tabel Akuntansi Bersih & Anti-Meluber
 */
function formatSheetTable_(sheet, sheetName) {
  try {
    var lastRow = Math.max(1, sheet.getLastRow());
    var lastCol = Math.max(1, sheet.getLastColumn());

    // A. Kunci Baris Judul Header
    sheet.setFrozenRows(1);
    sheet.setRowHeight(1, 32);

    // B. Format Header: Latar Slate 900, Teks Putih Tebal, Rata Tengah
    var headerRange = sheet.getRange(1, 1, 1, lastCol);
    headerRange.setBackground("#0F172A");
    headerRange.setFontColor("#FFFFFF");
    headerRange.setFontWeight("bold");
    headerRange.setFontSize(10);
    headerRange.setHorizontalAlignment("center");
    headerRange.setVerticalAlignment("middle");
    headerRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);

    // C. Format Garis Border Tabel Lengkap
    var fullRange = sheet.getRange(1, 1, lastRow, lastCol);
    fullRange.setBorder(true, true, true, true, true, true, "#CBD5E1", SpreadsheetApp.BorderStyle.SOLID);
    fullRange.setVerticalAlignment("middle");
    fullRange.setFontSize(10);

    // D. Aturan Anti-Meluber: Teks panjang otomatis tertahan rapi di dalam sel (CLIP)
    fullRange.setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);

    // E. Baris Data (Row 2 ke bawah): Selang-seling warna (Zebra Striping) & Tinggi Baris Nyaman
    if (lastRow >= 2) {
      sheet.setRowHeights(2, lastRow - 1, 26);
      for (var r = 2; r <= lastRow; r++) {
        var rowBg = (r % 2 === 0) ? "#FFFFFF" : "#F8FAFC";
        sheet.getRange(r, 1, 1, lastCol).setBackground(rowBg);
      }

      // F. Format Khusus Sesuai Nama Sheet
      if (sheetName === "DataProduk") {
        // Kolom A (ID Produk): Center
        sheet.getRange(2, 1, lastRow - 1, 1).setHorizontalAlignment("center");
        // Kolom B (Nama Produk): Left, Bold
        sheet.getRange(2, 2, lastRow - 1, 1).setHorizontalAlignment("left").setFontWeight("bold");
        // Kolom C & D (Kategori, Satuan): Center
        sheet.getRange(2, 3, lastRow - 1, 2).setHorizontalAlignment("center");
        // Kolom E & F (Harga Modal, Harga Jual): Right, Format Rupiah
        sheet.getRange(2, 5, lastRow - 1, 2).setHorizontalAlignment("right").setNumberFormat('"Rp" #,##0');
        // Kolom G & H (Stok, Stok Min): Center, Number format
        sheet.getRange(2, 7, lastRow - 1, 2).setHorizontalAlignment("center").setNumberFormat('#,##0').setFontWeight("bold");
        // Kolom I (Gambar): Center, Clip
        if (lastCol >= 9) {
          sheet.getRange(2, 9, lastRow - 1, 1).setHorizontalAlignment("left").setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
        }
      } else if (sheetName === "DataTransaksi") {
        // Kolom A (No Invoice): Center, Bold
        sheet.getRange(2, 1, lastRow - 1, 1).setHorizontalAlignment("center").setFontWeight("bold");
        // Kolom B (Tanggal): Center
        sheet.getRange(2, 2, lastRow - 1, 1).setHorizontalAlignment("center");
        // Kolom C (Nama Pelanggan): Left, Bold
        sheet.getRange(2, 3, lastRow - 1, 1).setHorizontalAlignment("left").setFontWeight("bold");
        // Kolom D (No HP): Center
        sheet.getRange(2, 4, lastRow - 1, 1).setHorizontalAlignment("center");
        // Kolom F, G, H, I (Total, Diskon, Bayar, Piutang): Right, Format Rupiah
        sheet.getRange(2, 6, lastRow - 1, 4).setHorizontalAlignment("right").setNumberFormat('"Rp" #,##0');
        // Kolom J (Status Bayar): Center, Bold
        sheet.getRange(2, 10, lastRow - 1, 1).setHorizontalAlignment("center").setFontWeight("bold");
      } else if (sheetName === "DetailTransaksi") {
        sheet.getRange(2, 1, lastRow - 1, 2).setHorizontalAlignment("center");
        sheet.getRange(2, 3, lastRow - 1, 1).setHorizontalAlignment("center");
        sheet.getRange(2, 4, lastRow - 1, 1).setHorizontalAlignment("left").setFontWeight("bold");
        sheet.getRange(2, 5, lastRow - 1, 2).setHorizontalAlignment("center");
        sheet.getRange(2, 7, lastRow - 1, 2).setHorizontalAlignment("right").setNumberFormat('"Rp" #,##0');
      } else if (sheetName === "BukuKas") {
        sheet.getRange(2, 1, lastRow - 1, 2).setHorizontalAlignment("center");
        sheet.getRange(2, 3, lastRow - 1, 1).setHorizontalAlignment("center").setFontWeight("bold");
        sheet.getRange(2, 4, lastRow - 1, 1).setHorizontalAlignment("left");
        // Kolom E (Nominal): Right, Format Rupiah
        sheet.getRange(2, 5, lastRow - 1, 1).setHorizontalAlignment("right").setNumberFormat('"Rp" #,##0').setFontWeight("bold");
      }
    }

    // G. Lebar Kolom Proporsional & Auto-Resize
    sheet.autoResizeColumns(1, lastCol);
    for (var c = 1; c <= lastCol; c++) {
      var curW = sheet.getColumnWidth(c);
      sheet.setColumnWidth(c, Math.max(curW + 15, 80)); // Beri ruang padding ekstra agar teks tidak sempit
    }
  } catch (err) {
    Logger.log("Error formatSheetTable_: " + err.message);
  }
}

/**
 * Helper: Paksa Perbaiki Nama Toko Menjadi "UD. PUMA Toko Material Bangunan"
 */
function fixStoreNameToPuma() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) return;
  var sheet = ss.getSheetByName("TokoProfile");
  if (sheet && sheet.getLastRow() >= 2) {
    sheet.getRange(2, 2).setValue("UD. PUMA Toko Material Bangunan");
    SpreadsheetApp.flush();
    try {
      SpreadsheetApp.getUi().alert("Nama toko berhasil diperbarui ke: UD. PUMA Toko Material Bangunan!");
    } catch (e) {}
  }
}
