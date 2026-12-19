# PRODUCT REQUIREMENT DOCUMENT (PRD)
## APLIKASI KEUANGAN, KASIR (POS), & INVOICE TOKO MATERIAL BANGUNAN "UD. PUMA"

================================================================================
ZONA ATAS: SPESIFIKASI KEBUTUHAN PRODUK (BLUEPRINT AWAL)
================================================================================

### 1. Nama Projek & Problem Statement
- **Nama Projek:** Sistem Manajemen Kasir, Keuangan & Faktur Material "UD. PUMA"
- **Problem Statement:** 
  Toko material bangunan sering menghadapi tantangan operasional:
  1. Penghitungan belanja barang berulang dengan satuan beragam (sak semen, truk pasir/batu, batang besi, kaleng cat, kubik kayu) yang rawan salah hitung jika ditulis manual.
  2. Pembuatan faktur/nota yang lambat, padahal pembeli/kontraktor membutuhkan nota fisik bertandatangan untuk surat jalan pengantaran atau pengiriman rincian via WhatsApp.
  3. Arus kas toko tercampur antara modal pribadi, omzet kasir harian, piutang tempo proyek pelanggan, dan pengeluaran operasional (gaji kuli/sopir, solar armada, kulakan stok).
  4. Pemilik toko membutuhkan aplikasi yang responsif dan fleksibel: dapat digunakan kasir di meja toko menggunakan Laptop/PC, atau via Tablet/HP di lokasi gudang dan pemantauan pemilik toko secara mobile.

---

### 2. Peran Pengguna (User Roles)
- **Pemilik Toko (Owner / Admin):**
  - Mengelola profil identitas toko (Nama UD, Alamat, Kontak, Rekening Bank).
  - Mengelola katalog produk material, satuan jual, harga beli/modal, dan stok.
  - Memantau dasbor keuangan (total omzet, modal masuk, pengeluaran kas, laba bersih, piutang tempo).
  - Melakukan pencatatan kas masuk & kas keluar manual (suntikan modal, operasional, gaji, solar armada).
  - Melihat riwayat transaksi dan mengekspor rekap laporan keuangan (harian/bulanan/kustom) ke Excel/PDF.
- **Kasir / Petugas Toko:**
  - Melakukan transaksi penjualan cepat (POS) sesuai tata letak modern (layar sentuh ramah tablet/HP & keyboard laptop).
  - Menginput data pelanggan (Nama, No. HP/WA, Alamat kirim/proyek).
  - Memilih metode pembayaran (Lunas, DP / Uang Muka, atau Tempo / Piutang Proyek).
  - Menerbitkan faktur material / surat jalan pengiriman, mencetak fisik (A4/Setengah A4), atau mengirim rincian nota via WhatsApp secara otomatis.

---

### 3. Arsitektur & Lingkungan Kerja
- **Backend & Database:** Google Apps Script (GAS) + Google Sheets.
  - Beroperasi di cloud Google Drive pribadi toko (aman, gratis, tanpa sewa hosting server bulanan, multi-user real-time).
  - Mendukung *Safe Preview Mode*: antarmuka web dilengkapi simulasi data lokal (*mock backend*) sehingga langsung bisa dibuka dan diuji coba di browser lokal (laptop/HP) maupun di dalam iframe Google Apps Script.
- **Frontend & Antarmuka:** 
  - Single-Page Responsive Web Application (HTML5, Tailwind CSS via CDN, Vanilla JavaScript murni berperforma tinggi, Feather/Lucide SVG Icons).
  - *Client-Side In-Memory Caching & Optimistic UI*: Perpindahan menu antar tab (Dashboard, POS Kasir, Produk, Kas, Laporan, Pengaturan) berlangsung instan (0 detik tanpa loading ulang).
- **Format Tata Letak (Anti-AI Human-Crafted Aesthetic):**
  - **Laptop / PC Monitoring:** 3-Pane Layout terinspirasi desain referensi POS modern:
    - *Left Pane:* Dark sidebar navigasi ringkas dengan ikon SVG tajam dan avatar toko.
    - *Center Pane:* Header pencarian instan produk, tab filter kategori material, dan grid kartu produk bersih.
    - *Right Pane:* Panel "Order Details" aktif dengan input identitas pembeli, item keranjang (+/- qty), subtotal, status pembayaran, dan tombol cetak faktur.
  - **Tablet & Mobile (HP):** Navigasi bawah ramah jempol (*bottom navigation bar*), grid produk adaptif 2-kolom, serta *Floating Cart Drawer / Bottom Sheet* untuk melihat keranjang dan memproses faktur dengan mudah.

---

### 4. Alur Kerja Aplikasi (User Flow)
1. **Buka Aplikasi:**
   - Menampilkan halaman profil toko UD. PUMA, jam operasional, kontak toko, ringkasan saldo kas, dan total penjualan hari ini.
2. **Transaksi Kasir (POS):**
   - Kasir membuka menu "Kasir / POS".
   - Mencari produk material lewat search bar atau klik kategori ("Semen & Pasir", "Besi & Baja", "Cat & Kimia", "Pipa & Sanitasi", "Alat & Perkakas", dll).
   - Menekan kartu produk untuk memasukkan ke keranjang belanja.
   - Di panel kanan (Order Details), kasir mengisi:
     - Nama Pelanggan / Proyek
     - Nomor HP / WhatsApp
     - Alamat Pengiriman
     - Pilihan Status Pembayaran: **Lunas**, **DP (Uang Muka)**, atau **Tempo (Hutang)**.
   - Kasir menekan tombol "Buat Faktur & Bayar".
3. **Penerbitan Invoice / Surat Jalan:**
   - Nomor Invoice otomatis digenerate (contoh: `INV-202611-001`).
   - Sistem memotong stok produk secara otomatis di database.
   - Nilai pembayaran masuk otomatis ke catatan Kas Masuk.
   - Muncul modal pratinjau Faktur Penjualan Material:
     - Tombol **"Cetak Nota / PDF"** (Format cetak rapi A4/Setengah A4 dengan kop UD. PUMA, rincian produk, satuan, dan tanda tangan kasir & penerima barang).
     - Tombol **"Kirim ke WhatsApp"** (Otomatis membuka chat WhatsApp ke nomor pelanggan berisi rincian belanja dan link faktur).
4. **Manajemen Kas & Arus Modal:**
   - Menu "Buku Kas & Keuangan" menampilkan ringkasan:
     - **Saldo Kas Saat Ini**
     - **Total Kas Masuk** (Modal masuk + Penjualan tunai/DP)
     - **Total Kas Keluar** (Belanja kulakan material, solar armada, operasional, dll)
     - **Sisa Piutang Tempo** (Penjualan yang belum lunas)
   - Tombol "Tambah Kas Masuk" (untuk input modal awal, suntikan modal, atau pelunasan piutang).
   - Tombol "Tambah Kas Keluar" (untuk input beban operasional dan pembelian barang).
5. **Katalog & Stok Material:**
   - Tambah, edit, dan hapus barang material.
   - Mendukung satuan material fleksibel (Sak, Truk, Kubik, Batang, Kaleng/Pail, Dus, Meter, Pcs).
   - Indikator peringatan jika stok menipis (dibawah batas minimum).
6. **Laporan & Rekap:**
   - Filter transaksi dan arus kas berdasarkan periode: Hari Ini, Bulan Ini, atau Rentang Tanggal Kustom.
   - Tombol "Export Excel / CSV" untuk arsip pembukuan bulanan.

---

### 5. Desain Basis Data (Google Sheets Tanpa Karakter Underscore)
Sesuai standar ZettBOT, nama tab tidak boleh mengandung karakter underscore (`_`):

1. **Tab `TokoProfile` (Data Profil Toko):**
   - Kolom 0: `id` (e.g. "STORE-1")
   - Kolom 1: `namaToko` (e.g. "UD. PUMA Toko Material Bangunan")
   - Kolom 2: `slogan` (e.g. "Solusi Bahan Bangunan Lengkap, Cepat & Terpercaya")
   - Kolom 3: `alamat` (e.g. "Jl. Raya Industri Bangunan No. 88")
   - Kolom 4: `noTelepon` (e.g. "081234567890")
   - Kolom 5: `rekeningBank` (e.g. "BCA 123456789 a.n UD PUMA")
   - Kolom 6: `footerNota` (e.g. "Barang yang sudah dibeli tidak dapat ditukar kecuali ada perjanjian. Terima kasih atas kepercayaan Anda.")

2. **Tab `DataProduk` (Katalog Material & Stok):**
   - Kolom 0: `idProduk` (e.g. "PRD-001")
   - Kolom 1: `namaProduk` (e.g. "Semen Gresik 40kg")
   - Kolom 2: `kategori` (e.g. "Semen & Pasir")
   - Kolom 3: `satuan` (e.g. "Sak")
   - Kolom 4: `hargaModal` (e.g. 52000)
   - Kolom 5: `hargaJual` (e.g. 58000)
   - Kolom 6: `stok` (e.g. 250)
   - Kolom 7: `stokMin` (e.g. 20)
   - Kolom 8: `gambar` (URL gambar produk atau placeholder SVG)

3. **Tab `DataTransaksi` (Data Invoice Penjualan):**
   - Kolom 0: `noInvoice` (e.g. "INV-202611-001")
   - Kolom 1: `tanggal` (e.g. "2026-11-05 14:30:00")
   - Kolom 2: `namaPelanggan` (e.g. "Bpk. Hendra (Proyek Ruko)")
   - Kolom 3: `noHpPelanggan` (e.g. "081298765432")
   - Kolom 4: `alamatPelanggan` (e.g. "Jl. Mawar No. 12, Proyek Ruko Blok B")
   - Kolom 5: `totalBelanja` (e.g. 2900000)
   - Kolom 6: `diskon` (e.g. 0)
   - Kolom 7: `totalBayar` (e.g. 2000000)
   - Kolom 8: `sisaPiutang` (e.g. 900000)
   - Kolom 9: `statusBayar` ("Lunas" / "DP" / "Tempo")
   - Kolom 10: `catatan` (e.g. "Kirim sore dengan armada Colt Diesel")

4. **Tab `DetailTransaksi` (Rincian Item Invoice):**
   - Kolom 0: `idDetail` (e.g. "DET-202611-001-1")
   - Kolom 1: `noInvoice` (e.g. "INV-202611-001")
   - Kolom 2: `idProduk` (e.g. "PRD-001")
   - Kolom 3: `namaProduk` (e.g. "Semen Gresik 40kg")
   - Kolom 4: `satuan` (e.g. "Sak")
   - Kolom 5: `qty` (e.g. 50)
   - Kolom 6: `hargaSatuan` (e.g. 58000)
   - Kolom 7: `subtotal` (e.g. 2900000)

5. **Tab `BukuKas` (Arus Keuangan Masuk & Keluar):**
   - Kolom 0: `idKas` (e.g. "KAS-202611-001")
   - Kolom 1: `tanggal` (e.g. "2026-11-05 14:30:00")
   - Kolom 2: `jenisKas` ("Masuk" / "Keluar")
   - Kolom 3: `kategori` ("Penjualan Kasir" / "Modal Awal" / "Suntikan Modal" / "Belanja Material" / "Operasional & Solar" / "Gaji" / "Lainnya")
   - Kolom 4: `nominal` (e.g. 2000000)
   - Kolom 5: `keterangan` (e.g. "Pembayaran Faktur INV-202611-001 (Bpk. Hendra)")
   - Kolom 6: `refNoInvoice` (e.g. "INV-202611-001" atau "-")

---

### 6. Aturan Validasi & Logika Khusus
1. **Penomoran Otomatis Sekuensial (Anti-Collision Lock):**
   - Format: `INV-YYYYMM-XXX` untuk Invoice dan `KAS-YYYYMM-XXX` untuk Kas.
   - Dihitung dari `MAX + 1` nomor urut tertinggi pada periode tahun-bulan berjalan, dilindungi penguncian agar aman saat multi-user.
2. **Validasi Keranjang & Stok:**
   - Kasir tidak dapat memproses transaksi jika keranjang kosong.
   - Peringatan instan jika jumlah beli melebihi sisa stok di gudang.
3. **Logika Keuangan Otomatis:**
   - Jika status bayar = "Lunas", nominal masuk ke Buku Kas = `totalBelanja - diskon`.
   - Jika status bayar = "DP", nominal masuk ke Buku Kas = `totalBayar`, dan sisa tercatat sebagai `sisaPiutang`.
   - Jika status bayar = "Tempo", sisa piutang tercatat penuh dan belum menambah kas tunai hingga ada pembayaran susulan.
4. **Proteksi Backend Google Apps Script:**
   - Gunakan `COL` index-based mapping (bebas dari error perubahan teks header).
   - Gunakan `SpreadsheetApp.flush()` di akhir penulisan data.
   - Gunakan `getDisplayValues()` untuk membaca tanggal dan angka bebas distorsi zona waktu.
   - Gunakan `event.preventDefault()` dan ekstrak data primitif sebelum kirim ke backend.

---

### 7. Rencana Antarmuka (UI Components & Pages)
1. **Header & Sidebar Terpadu:**
   - Logo UD. PUMA, status online, jam & tanggal real-time.
   - Navigasi:
     - 🏢 **Profil Toko & Dashboard** (Tentang Toko, Jam Buka, Ringkasan Cepat)
     - 🛒 **Kasir / POS** (Layar kasir modern sesuai gambar referensi)
     - 📦 **Stok & Produk** (Katalog bahan bangunan & update stok)
     - 💵 **Buku Kas & Keuangan** (Arus modal masuk, kasir, operasional)
     - 📑 **Riwayat Faktur & Laporan** (Daftar faktur, cetak ulang, export Excel)
     - ⚙️ **Pengaturan Toko** (Ganti nama toko, kontak WA, rekening, footer nota)
2. **Layar Kasir (POS):**
   - Search bar produk instan.
   - Filter chips kategori material: *Semua, Semen & Pasir, Besi & Baja, Cat & Kimia, Pipa & Sanitasi, Alat & Perkakas, Kayu & Triplek, Lain-lain*.
   - Kartu produk modern dengan thumbnail, nama, satuan, stok sisa, harga, dan tombol klik tambah cepat.
   - Panel Order Details di sisi kanan (Desktop/Tab) / Bottom Drawer (HP):
     - Nomor pesanan aktif & tanggal.
     - Input Nama Pelanggan, Nomor WhatsApp, Alamat Proyek.
     - Daftar belanjaan dengan thumbnail kecil, nama produk, satuan, tombol `[-] Qty [+]`, dan tombol hapus item.
     - Rincian kalkulasi: Subtotal, Diskon, Total Akhir.
     - Dropdown Status Pembayaran (Lunas, DP/Sebagian, Tempo/Hutang).
     - Tombol merah cerah tegas: "Buat Faktur & Proses Pembayaran".
3. **Modal Faktur Material (Print-Ready & WA Share):**
   - Tampilan kertas faktur nota toko material:
     - Kop Faktur: UD. PUMA, Alamat, No. Telp/WA.
     - Data Nota: No. Faktur, Tanggal, Nama Pelanggan, Alamat Proyek, No. HP.
     - Tabel item: No, Nama Material, Satuan, Qty, Harga Satuan, Jumlah.
     - Total, Terbayar, Sisa Hutang/Tempo.
     - Info Pembayaran Rekening Toko.
     - Tanda tangan: Kasir/Hormat Kami & Penerima Barang.
     - Tombol Aksi: "Cetak Nota / PDF" & "Kirim ke WhatsApp Pelanggan".

---

### 8. Kriteria Pengujian (Acceptance Checklist)
- [ ] Buka aplikasi, profil toko UD. PUMA dan ringkasan kas tampil dengan benar.
- [ ] Tambah produk ke keranjang belanja dari kategori material yang berbeda.
- [ ] Ubah kuantitas `[+]` dan `[-]`, subtotal terhitung otomatis secara presisi.
- [ ] Isi data pelanggan (Nama, No HP, Alamat) dan pilih status bayar Lunas / DP.
- [ ] Tekan "Buat Faktur & Proses": stok produk otomatis terpotong dan nomor faktur sekuensial terbentuk.
- [ ] Buka modal faktur: tombol cetak membuka dialog print faktur A4 yang rapi, dan tombol WhatsApp membuka link wa.me dengan teks terformat.
- [ ] Buka menu Buku Kas: uang masuk dari transaksi kasir otomatis tercatat di kas masuk.
- [ ] Coba input Kas Masuk manual (modal tambahan) dan Kas Keluar manual (solar armada / belanja kulakan), saldo kas terhitung akurat.
- [ ] Responsif di layar HP (lebar 360px - 430px) dan Laptop (1366px - 1920px).

================================================================================
ZONA BAWAH: MASTER CONTEXT & LOGIKA SISTEM TERKINI (LIVING CONTEXT)
================================================================================
- **Status Arsitektur Aktif:** Google Apps Script (`code.gs`, `setup.gs`) + Standalone Responsive Web App (`index.html`) dengan dukungan Safe Preview Mode (Mock Server Lokal untuk Browser Testing langsung).
- **Struktur Berkas Projek:**
  - `ZettBOT.md`: File dongle & gateway lisensi.
  - `prd.md`: Master specification & single source of truth.
  - `auth.gs`: Modul keamanan & autentikasi PIN, sinkronisasi `TokoProfile` kolom ke-9 (`PIN Akses`).
  - `code.gs`: Controller backend GAS, route `doGet()`, index-based mapping, LockService, `SpreadsheetApp.flush()`.
  - `setup.gs`: Inisialisasi sheet idempoten tanpa underscore (`TokoProfile`, `DataProduk`, `DataTransaksi`, `DetailTransaksi`, `BukuKas`), penambahan header aman & dummy data awal.
  - `index.html`: UI Frontend modern monolitik (HTML5 + Tailwind CSS + JS) responsif laptop/tab/mobile, in-memory caching 0-loading, modal print faktur material & share WhatsApp.
- **Skema Kolom Database Terkini:** Mengikuti 5 tab di Zona Atas (Poin 5) dengan kolom ke-9 `PIN Akses` pada sheet `TokoProfile`.
- **Logika Bisnis Terkini:**
  - Penomoran faktur: `INV-YYYYMM-XXX` sekuensial.
  - Penomoran kas: `KAS-YYYYMM-XXX` sekuensial.
  - Status bayar (4 Opsi): `Cash` (Kas Masuk = Total Bayar, Piutang = 0), `Transfer` (Kas Masuk = Total Bayar, Piutang = 0), `DP` (Kas Masuk = Uang Muka, Piutang = Sisa), `Tempo` (Kas Masuk = 0, Piutang = Total Belanja).
  - Kolom catatan/keterangan disertakan dinamis pada transaksi dan mutasi kas.
- **Log Pembaruan Resmi:**
  - [2026-11-05] Inisialisasi PRD resmi oleh ZettBOT v4.1 untuk UD. PUMA Toko Material Bangunan.
  - [2026-11-05] Pemasangan wadah Logo Toko di Navbar, Hero Dashboard, Kop Faktur, dan integrasi grafik interaktif Chart.js (Tren Arus Kas 7 Hari & Donut Kategori Terlaris).
  - [2026-11-05] Hotfix Penambahan Pembelian Langsung: Kuantitas pembelian material pada keranjang kasir bisa diketik angka langsung (`setCartQty`), validasi stok diubah menjadi warning notification agar pesanan indent/dropship tetap bisa diproses langsung, proteksi auto-recovery sheet & dynamic column mapping di `code.gs` (`saveTransaction`), serta sinkronisasi penutupan otomatis drawer mobile saat faktur terbit.
  - [2026-11-05] Revisi UX Produk, Tabel Google Sheets & Manajemen Stok Cepat:
    1. Penggantian foto material langsung dari Galeri HP / File PC dengan auto-compression di browser; input URL Drive/link eksternal disembunyikan agar user tidak perlu berurusan dengan link.
    2. Format tabel Google Sheets profesional di `setup.gs`: Clip Text Wrap Strategy (teks anti-meluber), full borders `#CBD5E1`, zebra striping, currency number format `Rp #,##0`, serta menu custom spreadsheet "UD. PUMA" -> "Rapikan Tampilan Tabel Spreadsheet".
    3. UI form produk diperhalus (sentence-case, rounded-xl, feedback visual modern).
    4. Fitur Ubah Stok Cepat langsung di web app (`#quickStockModal`, tombol `⚡ + Stok`, dan badge interaktif) dengan backend `quickUpdateStock` di `code.gs`.
  - [2026-11-06] Revisi Mobile APK & Keamanan PIN Terdistribusi:
    1. Perbaikan harga modal & jual gagal disimpan di HP karena error batas 50.000 karakter Google Sheets: Foto dari kamera HP dikompresi maksimal 220px/0.55 (< 8KB) dan diproteksi backend `saveProductImageSafely_` via Google Drive folder `UD_PUMA_FOTO_MATERIAL` atau auto-truncate jika melebihi 45.000 karakter. Warna font harga jual diubah netral (`text-slate-900`).
    2. Modularisasi kode: Logika keamanan PIN dipecah ke berkas terpisah `auth.gs`.
    3. Fitur Keamanan PIN Masuk Aplikasi: Layar kunci interaktif PIN glassmorphism (`#pinLockScreen`) dengan numpad virtual responsif sentuhan HP, dukungan keyboard PC, serta integrasi ganti PIN dari Web App/APK maupun langsung dari Google Sheets tab `TokoProfile` kolom ke-9 (`PIN Akses`). Default PIN: `1234`.
    4. Tampilan modern Mobile POS: Bottom navigation bar 5 tab (Kasir, Stok, Faktur, Kas, Menu, Kunci) khusus perangkat mobile dan APK.
  - [2026-11-06] Revisi Besar v2.0 (Bug Fixes, Status Bayar 4-Pilihan, Notifikasi Transaksi & Wrapper APK Native):
    1. Perbaikan Bug: Tombol Nota (`#mobileCartBtn`) di header mobile kini hanya tampil di tab Kasir POS; `clearCart()` mereset metode bayar ke Cash & membersihkan field catatan; pelunasan kas (`saveKasEntry`) memperbarui status piutang ke Cash secara akurat; toast notification disesuaikan posisinya di atas mobile bottom nav bar (`bottom-20 md:bottom-6`).
    2. Status Bayar 4 Opsi: Menghilangkan opsi usang "Lunas", diganti dengan 4 tombol selector modern (`Cash`, `Transfer`, `DP`, `Tempo`) pada Order Details desktop & Mobile Cart Drawer; field catatan/keterangan dinamis diinput kasir dan tersimpan ke Google Sheets.
    3. Notifikasi Transaksi Sukses: Banner interaktif `#txNotifBanner` animasi slide-in otomatis muncul di bagian atas layar saat faktur berhasil terbit.
    4. Auto-Formatting Baris Sheets: Helper function `formatNewTrxRow_()` dan `formatNewKasRow_()` otomatis memformat baris baru (currency format `Rp #,##0`, zebra striping, border solid, badge warna status bayar & jenis kas) setiap ada penambahan data transaksi atau kas.
    5. Proyek APK Android Resmi (`apk-project/`): Wrapper WebView native Android lengkap dengan `MainActivity.java`, `AndroidManifest.xml`, Gradle 8.4, Proguard rules, network security config, script generator icon multi-densitas (`generate_icon.ps1`), dan panduan kompilasi `PANDUAN_BUILD_APK.md`.
  - [2026-11-07] Arsitektur Terpisah (Decoupled Frontend di VS Code + Backend GAS API 1x Deploy):
    1. Backend `code.gs`: Menambahkan endpoint API `doPost(e)`, parsing parameter pada `doGet(e)`, dan dispatcher `handleApiRequest_` yang melayani seluruh operasi data via REST JSON output. Backend hanya perlu di-deploy 1 KALI SEUMUR HIDUP sebagai Web App (Who has access: Anyone).
    2. Frontend `index.html`: Dilengkapi Smart Runtime Adapter dan polyfill `google.script.run` yang otomatis mengalihkan request ke HTTP `fetch()` saat dibuka mandiri di VS Code, browser lokal, atau APK Android. Kartu pengaturan API interaktif di tab Pengaturan Toko dengan status indikator 🟢 Terhubung / 🟡 Mode Mandiri.
    3. Ekosistem Lokal VS Code: Ditambahkan pintasan `buka_aplikasi.bat` untuk membuka aplikasi langsung di browser default saat bekerja di VS Code. Menghilangkan kebutuhan untuk melakukan ritual copy-paste manual dan re-deploy versi baru setiap kali ada perbaikan desain/tata letak.
  - [2026-11-12] Redesign Antarmuka Gelap Modern (Dark Theme Elegan):
    1. Implementasi palet tema gelap elegan (`#0d1117`, `#161b22`, border `#30363d`) dengan aksen biru royal (`#2563eb`) menggantikan tema terang/merah lama pada seluruh modul kasir, sidebar, navbar mobile, form, kartu produk, dan tabel.
    2. Perbaikan Navbar Mobile APK: Bottom navigation bar mobile diubah ke tema gelap glassmorphism (`bg-[#161b22]/95` dengan `backdrop-blur-xl`), border top halus, tombol aktif biru dengan indikator atas dan ikon berefek drop-shadow glow.
  - [2026-11-14] Perapian Layout Invoice & Isolasi Tanda Tangan Lintas Perangkat:
    1. Penghapusan Kolom Layanan Pelanggan: Menghilangkan blok teks di sisi kiri bawah lembar invoice sehingga footer faktur lebih lapang dan minimalis.
    2. Format Tanda Tangan Konsisten: Mengubah teks pengesahan menjadi `Hormat Kami,` (tanpa embel-embel teks di sampingnya), menyediakan ruang tanda tangan 56px, garis solid tegas, dan menempatkan `( UD. PUMA )` tepat di bawah garis tanda tangan secara proporsional di Android maupun Laptop.
    3. Peningkatan Kontras Alamat Toko: Memperbesar dan mempertegas teks alamat toko di kop kanan atas dengan font bold hitam pekat (`#0f172a !important`).
    4. Auto-Sanitasi Residu Data: Mencegah nama toko lama ("Putra Mandiri") dan frasa usang "surat jalan" muncul di invoice secara real-time dengan filter otomatis di `showInvoiceModal`.
    5. Peningkatan Kontras & Kejelasan Seluruh Teks Invoice: Menghilangkan seluruh warna teks abu-abu/samar (`text-slate-400`, `text-slate-500`, `text-slate-600`) pada `#printArea`, menaikkan ukuran font minimum ke `text-xs`, menebalkan seluruh rincian tabel barang (`namaProduk`, `satuan`, `qty`, `hargaSatuan`, `subtotal`), label metadata (`TO :`, `Invoice Date`, `Invoice No`), rincian pembayaran, dan total tagihan dengan warna hitam pekat (`#0f172a` / `#1e293b`) serta isolasi CSS `!important` agar tajam maksimal di Android, Laptop, dan cetak fisik A4/PDF.
  - [2026-12-18] Peningkatan Profesionalisme & Fitur Nilai Tambah (Non-Destruktif):
    1. Kasir POS (`#view-pos` & `#mobileCartDrawer`): Menambahkan `renderCategoryPills()` untuk mengisi `#categoryPills` secara dinamis beserta jumlah item; auto-saran pelanggan langganan (`#custSuggestDesktop` / `#custSuggestMobile`) yang otomatis menyinkronkan dan mengisi Nama, No. WA, & Alamat; kalkulator kembalian tunai cepat (`#cashCalculatorWrapper` / `#mobCashCalculatorWrapper`) untuk metode `Cash` dengan tombol nominal instan; serta shortcut keyboard `/` atau `F2` (fokus cari barang) dan `Esc` (tutup modal/drawer).
    2. Dashboard Eksekutif (`#view-dashboard`): Menambahkan filter periode ringkasan (`Hari Ini`, `7 Hari`, `Bulan Ini`, `Semua`), panel **Top 5 Material Terlaris** (`#dashTopProductsList`), dan panel **Daftar Piutang Aktif (DP / Tempo)** (`#dashActivePiutangList`) dengan tombol cepat **Lunasi** dan **Tagih WA** (`sendPiutangReminderWA`).
    3. Riwayat Faktur, Buku Kas & Stok: Menambahkan kartu ringkasan total terfilter + filter rentang tanggal (`#invoiceDateFrom`–`#invoiceDateTo`) + tombol **Tagih WA** pada `#view-laporan` (serta `exportToCSV()` mengikuti filter aktif); pencarian & filter Masuk/Keluar pada `#view-kas`; filter kategori, toggle **Stok Menipis**, & indikator estimasi total nilai stok (`#manageTotalAssetVal`) pada `#view-produk`.
    4. UX & Native Polish: Animasi transisi antar-tab (`viewFadeSlide`), ikon SVG vektor pada lock screen & modal ubah PIN, serta modal konfirmasi kustom modern (`#confirmActionModal`) pengganti `confirm()` browser agar aman di Google Apps Script iframe & APK Android.
    5. Sinkronisasi 1-Klik ke Google Apps Script & APK Android (`clasp`): Ditambahkan [`deploy_ke_android.bat`](file:///e:/WEBAPP/UD.PUMA/deploy_ke_android.bat), [`.claspignore`](file:///e:/WEBAPP/UD.PUMA/.claspignore), dan [`appsscript.json`](file:///e:/WEBAPP/UD.PUMA/appsscript.json) untuk validasi sintaks otomatis, `clasp push -f`, dan `clasp redeploy` ke Deployment ID APK (`AKfycby88nErTvyAtBw_Jb4pQ02x34NJ9p5q7XIOUA9d3RA2qjYutv7gWk7sdgDKYOnE8frzeg`) tanpa mengubah URL `/exec` maupun install ulang APK.
    6. Animasi Pembuka & Layar Masuk Android (`#appSplashScreen`, `#pinLockScreen` & Native Boot Splash): Menambahkan splash screen sinematik 1,8 detik di [`index.html`](file:///e:/WEBAPP/UD.PUMA/index.html) dengan latar aurora glow + grid arsitektur, emblem ber-orbital ganda dengan efek *shimmer sweep*, teks muncul bertahap (*staggered reveal*), serta peningkatan animasi Layar PIN (*floating orbs*, *halo pulse*, dan efek *zoom-fade unlock* hijau saat PIN benar). Pada [`activity_main.xml`](file:///e:/WEBAPP/UD.PUMA/apk-project/app/src/main/res/layout/activity_main.xml) dan [`MainActivity.java`](file:///e:/WEBAPP/UD.PUMA/apk-project/app/src/main/java/id/udpuma/kasir/MainActivity.java), ditambahkan native animated splash overlay (`#nativeSplashOverlay`) saat WebView menyambung ke server.
    7. Auto-Build APK Gratis via GitHub Actions (`.github/workflows/build-apk.yml`): Memperbaiki kompatibilitas Gradle 8.2 pada [`settings.gradle`](file:///e:/WEBAPP/UD.PUMA/apk-project/settings.gradle) & [`gradle-wrapper.properties`](file:///e:/WEBAPP/UD.PUMA/apk-project/gradle/wrapper/gradle-wrapper.properties), menghapus method usang `setAppCacheEnabled` pada [`MainActivity.java`](file:///e:/WEBAPP/UD.PUMA/apk-project/app/src/main/java/id/udpuma/kasir/MainActivity.java) agar kompatibel dengan Android SDK 34 + set `LOAD_NO_CACHE`, menandatangani release universal APK agar bisa langsung diinstall di HP (`v4.2`), serta menambahkan workflow cloud build gratis di [`.github/workflows/build-apk.yml`](file:///e:/WEBAPP/UD.PUMA/.github/workflows/build-apk.yml).
    8. Standalone Android App — Bebas Banner Google Apps Script & Zero Blank Putih (`v4.3`): Mengarahkan `WEB_APP_URL` di [`MainActivity.java`](file:///e:/WEBAPP/UD.PUMA/apk-project/app/src/main/java/id/udpuma/kasir/MainActivity.java) ke hosting mandiri GitHub Pages (`https://eightstimewa.github.io/PUMA-ONLINE/`), mengisi `DEFAULT_GAS_API_URL` di [`index.html`](file:///e:/WEBAPP/UD.PUMA/index.html) dengan URL `/exec` Google Apps Script agar data tetap tersinkron otomatis ke Google Sheets tanpa banner peringatan Google, menambahkan **Critical Inline CSS** `#critical-dark-boot` + `meta theme-color` `#080c14` di [`index.html`](file:///e:/WEBAPP/UD.PUMA/index.html), menyetel `webView.setBackgroundColor(0xFF080C14)` dan jeda halus 250ms sebelum `hideNativeSplashOverlay()` di [`MainActivity.java`](file:///e:/WEBAPP/UD.PUMA/apk-project/app/src/main/java/id/udpuma/kasir/MainActivity.java), serta menambahkan `github.io` ke [`network_security_config.xml`](file:///e:/WEBAPP/UD.PUMA/apk-project/app/src/main/res/xml/network_security_config.xml).
    9. Hotfix Stuck di Logo Splash (`index.html`): Memperbaiki konflik spesifisitas CSS pada `#critical-dark-boot` di mana `#appSplashScreen { display: flex; }` menimpa class Tailwind `.hidden` sehingga layar logo tidak bisa tertutup. Diubah menjadi `:not(.hidden)` + `#appSplashScreen.hidden, #pinLockScreen.hidden { display: none !important; opacity: 0 !important; pointer-events: none !important; visibility: hidden !important; }` dan diperkuat kontrol `style.display` eksplisit pada `initSplashScreen()`, `dismissSplashScreen()`, `initPinSecurity()`, `verifyPinInput()`, dan `lockApplication()`.

