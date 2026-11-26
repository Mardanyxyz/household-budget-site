/* DompetKeluarga — household data for Keluarga Santoso, Jakarta Selatan.
   Ayah Budi (karyawan swasta), Ibu Sari (desainer lepas), dua anak:
   Raka (12, SMP) dan Nara (8, SD). All amounts in rupiah. Months are
   keyed "2026-09", "2026-10", "2026-11". */
window.DK_DATA = (function () {
  var CATEGORIES = [
    { id: "dapur", name: "Belanja Dapur", color: "#0f766e" },
    { id: "listrik", name: "Listrik & Air", color: "#d97706" },
    { id: "transport", name: "Transport", color: "#2563eb" },
    { id: "sekolah", name: "Sekolah Anak", color: "#7c3aed" },
    { id: "kesehatan", name: "Kesehatan", color: "#dc2626" },
    { id: "makan", name: "Makan di Luar", color: "#ea580c" },
    { id: "hiburan", name: "Hiburan", color: "#db2777" },
    { id: "cicilan", name: "Cicilan", color: "#475569" },
    { id: "lainnya", name: "Lainnya", color: "#65a30d" }
  ];

  var BUDGETS = {
    dapur: 3000000, listrik: 950000, transport: 1200000, sekolah: 2600000,
    kesehatan: 600000, makan: 900000, hiburan: 500000, cicilan: 1250000, lainnya: 500000
  };

  // type: "in" pemasukan, "out" pengeluaran. day = tanggal dalam bulan.
  var TRANSACTIONS = [
    // ---- November 2026 ----
    { month: "2026-11", day: 1, desc: "Gaji Ayah Budi (PT Nusantara Raya)", cat: "gaji", type: "in", amount: 12000000 },
    { month: "2026-11", day: 2, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 685000 },
    { month: "2026-11", day: 3, desc: "SPP Raka (SMP) November", cat: "sekolah", type: "out", amount: 1850000 },
    { month: "2026-11", day: 4, desc: "Bensin Pertalite — Avanza", cat: "transport", type: "out", amount: 300000 },
    { month: "2026-11", day: 5, desc: "Cicilan motor Honda Beat", cat: "cicilan", type: "out", amount: 1250000 },
    { month: "2026-11", day: 6, desc: "Belanja Indomaret — sabun, detergen, tisu", cat: "dapur", type: "out", amount: 342000 },
    { month: "2026-11", day: 7, desc: "Makan malam keluarga di Warteg Bahari", cat: "makan", type: "out", amount: 128000 },
    { month: "2026-11", day: 8, desc: "Les matematika Raka (4x pertemuan)", cat: "sekolah", type: "out", amount: 750000 },
    { month: "2026-11", day: 9, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 712000 },
    { month: "2026-11", day: 10, desc: "Honor desain lepas Ibu Sari — logo toko kue", cat: "gaji", type: "in", amount: 3500000 },
    { month: "2026-11", day: 11, desc: "Tagihan listrik PLN", cat: "listrik", type: "out", amount: 685000 },
    { month: "2026-11", day: 12, desc: "Tagihan air PAM Jaya", cat: "listrik", type: "out", amount: 212000 },
    { month: "2026-11", day: 13, desc: "Internet IndiHome 50 Mbps", cat: "listrik", type: "out", amount: 350000 },
    { month: "2026-11", day: 14, desc: "Parkir & tol — antar jemput sekolah", cat: "transport", type: "out", amount: 186000 },
    { month: "2026-11", day: 15, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 648000 },
    { month: "2026-11", day: 16, desc: "Kontrol gigi Nara di klinik", cat: "kesehatan", type: "out", amount: 275000 },
    { month: "2026-11", day: 17, desc: "Bioskop keluarga — film animasi", cat: "hiburan", type: "out", amount: 240000 },
    { month: "2026-11", day: 18, desc: "Bensin Pertalite — Avanza", cat: "transport", type: "out", amount: 300000 },
    { month: "2026-11", day: 19, desc: "Iuran BPJS Kesehatan keluarga", cat: "kesehatan", type: "out", amount: 350000 },
    { month: "2026-11", day: 20, desc: "Buku & alat tulis Nara", cat: "sekolah", type: "out", amount: 214000 },
    { month: "2026-11", day: 21, desc: "Makan siang keluarga — Ayam Goreng Mbok Berek", cat: "makan", type: "out", amount: 186000 },
    { month: "2026-11", day: 22, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 597000 },
    { month: "2026-11", day: 23, desc: "Langganan streaming — Netflix & Spotify", cat: "hiburan", type: "out", amount: 198000 },
    { month: "2026-11", day: 24, desc: "Ojek online — Ibu Sari ke klien", cat: "transport", type: "out", amount: 96000 },
    { month: "2026-11", day: 25, desc: "Obat flu & vitamin keluarga", cat: "kesehatan", type: "out", amount: 142000 },
    { month: "2026-11", day: 26, desc: "Jajan anak — bekal Raka & Nara", cat: "lainnya", type: "out", amount: 150000 },
    // ---- Oktober 2026 ----
    { month: "2026-10", day: 1, desc: "Gaji Ayah Budi (PT Nusantara Raya)", cat: "gaji", type: "in", amount: 12000000 },
    { month: "2026-10", day: 2, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 701000 },
    { month: "2026-10", day: 3, desc: "SPP Raka (SMP) Oktober", cat: "sekolah", type: "out", amount: 1850000 },
    { month: "2026-10", day: 5, desc: "Cicilan motor Honda Beat", cat: "cicilan", type: "out", amount: 1250000 },
    { month: "2026-10", day: 6, desc: "Belanja bulanan — beras, minyak, telur", cat: "dapur", type: "out", amount: 1240000 },
    { month: "2026-10", day: 9, desc: "Honor desain lepas Ibu Sari — katalog batik", cat: "gaji", type: "in", amount: 2800000 },
    { month: "2026-10", day: 10, desc: "Tagihan listrik PLN", cat: "listrik", type: "out", amount: 712000 },
    { month: "2026-10", day: 11, desc: "Tagihan air PAM Jaya", cat: "listrik", type: "out", amount: 198000 },
    { month: "2026-10", day: 12, desc: "Internet IndiHome 50 Mbps", cat: "listrik", type: "out", amount: 350000 },
    { month: "2026-10", day: 13, desc: "Les matematika Raka (4x pertemuan)", cat: "sekolah", type: "out", amount: 750000 },
    { month: "2026-10", day: 15, desc: "Bensin Pertalite — Avanza", cat: "transport", type: "out", amount: 300000 },
    { month: "2026-10", day: 16, desc: "Makan malam keluarga — Sate Khas Senayan", cat: "makan", type: "out", amount: 342000 },
    { month: "2026-10", day: 18, desc: "Servis AC — 2 unit", cat: "lainnya", type: "out", amount: 380000 },
    { month: "2026-10", day: 20, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 655000 },
    { month: "2026-10", day: 22, desc: "Berenang akhir pekan — keluarga", cat: "hiburan", type: "out", amount: 275000 },
    { month: "2026-10", day: 24, desc: "Bensin Pertalite — Avanza", cat: "transport", type: "out", amount: 300000 },
    { month: "2026-10", day: 25, desc: "Iuran BPJS Kesehatan keluarga", cat: "kesehatan", type: "out", amount: 350000 },
    { month: "2026-10", day: 27, desc: "Seragam olahraga Nara", cat: "sekolah", type: "out", amount: 265000 },
    { month: "2026-10", day: 28, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 588000 },
    { month: "2026-10", day: 30, desc: "Langganan streaming — Netflix & Spotify", cat: "hiburan", type: "out", amount: 198000 },
    // ---- September 2026 ----
    { month: "2026-09", day: 1, desc: "Gaji Ayah Budi (PT Nusantara Raya)", cat: "gaji", type: "in", amount: 12000000 },
    { month: "2026-09", day: 3, desc: "SPP Raka (SMP) September", cat: "sekolah", type: "out", amount: 1850000 },
    { month: "2026-09", day: 4, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 690000 },
    { month: "2026-09", day: 5, desc: "Cicilan motor Honda Beat", cat: "cicilan", type: "out", amount: 1250000 },
    { month: "2026-09", day: 8, desc: "Honor desain lepas Ibu Sari — brosur kafe", cat: "gaji", type: "in", amount: 3200000 },
    { month: "2026-09", day: 10, desc: "Tagihan listrik PLN", cat: "listrik", type: "out", amount: 658000 },
    { month: "2026-09", day: 11, desc: "Tagihan air PAM Jaya", cat: "listrik", type: "out", amount: 205000 },
    { month: "2026-09", day: 12, desc: "Internet IndiHome 50 Mbps", cat: "listrik", type: "out", amount: 350000 },
    { month: "2026-09", day: 14, desc: "Les matematika Raka (4x pertemuan)", cat: "sekolah", type: "out", amount: 750000 },
    { month: "2026-09", day: 16, desc: "Belanja bulanan — beras, minyak, telur", cat: "dapur", type: "out", amount: 1180000 },
    { month: "2026-09", day: 19, desc: "Bensin Pertalite — Avanza", cat: "transport", type: "out", amount: 300000 },
    { month: "2026-09", day: 21, desc: "Makan malam keluarga — Soto Betawi", cat: "makan", type: "out", amount: 264000 },
    { month: "2026-09", day: 23, desc: "Belanja mingguan Pasar Minggu", cat: "dapur", type: "out", amount: 612000 },
    { month: "2026-09", day: 25, desc: "Iuran BPJS Kesehatan keluarga", cat: "kesehatan", type: "out", amount: 350000 },
    { month: "2026-09", day: 27, desc: "Bensin Pertalite — Avanza", cat: "transport", type: "out", amount: 300000 },
    { month: "2026-09", day: 29, desc: "Buku cerita Nara & mainan edukasi", cat: "hiburan", type: "out", amount: 320000 }
  ];

  var GOALS = [
    { id: "darurat", name: "Dana Darurat", target: 30000000, saved: 18400000, note: "6 bulan pengeluaran pokok — aman bila ada keadaan tak terduga." },
    { id: "liburan", name: "Liburan Keluarga ke Yogyakarta", target: 8000000, saved: 5200000, note: "Kereta, hotel 3 malam, dan wisata Candi Prambanan — berangkat Juni 2027." },
    { id: "rumah", name: "DP Rumah", target: 150000000, saved: 42000000, note: "Rumah pertama di pinggiran Jakarta — cicilan mulai setelah DP 30% tercapai." },
    { id: "laptop", name: "Laptop untuk Raka", target: 9000000, saved: 6750000, note: "Untuk tugas sekolah dan belajar coding — dibeli saat tabungan penuh." }
  ];

  var BILLS = [
    { id: "pln", name: "Listrik PLN", amount: 685000, due: 20, paid: true },
    { id: "pam", name: "Air PAM Jaya", amount: 212000, due: 20, paid: true },
    { id: "inet", name: "Internet IndiHome", amount: 350000, due: 15, paid: true },
    { id: "spp", name: "SPP Raka (SMP)", amount: 1850000, due: 5, paid: true },
    { id: "motor", name: "Cicilan Motor Beat", amount: 1250000, due: 5, paid: true },
    { id: "bpjs", name: "BPJS Kesehatan", amount: 350000, due: 10, paid: true },
    { id: "sampah", name: "Iuran Kebersihan RT", amount: 75000, due: 10, paid: false },
    { id: "les", name: "Les Matematika Raka", amount: 750000, due: 28, paid: false }
  ];

  var MONTHS = ["2026-09", "2026-10", "2026-11"];
  var MONTH_NAMES = {
    "2026-09": "September 2026", "2026-10": "Oktober 2026", "2026-11": "November 2026"
  };

  return {
    categories: CATEGORIES, budgets: BUDGETS, transactions: TRANSACTIONS,
    goals: GOALS, bills: BILLS, months: MONTHS, monthNames: MONTH_NAMES
  };
})();
