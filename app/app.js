/* DompetKeluarga — application logic: routing, rendering, and every control.
   State lives in memory and is saved to localStorage so the family's edits
   survive a reload; the seed figures come from data.js. */
(function () {
  "use strict";
  var D = window.DK_DATA;
  var CH = window.DK_CHARTS;
  var STORE_KEY = "dompetkeluarga-v1";

  function loadState() {
    try {
      var raw = localStorage.getItem(STORE_KEY);
      if (raw) {
        var s = JSON.parse(raw);
        if (s && Array.isArray(s.transactions) && s.transactions.length) return s;
      }
    } catch (e) { /* fresh start below */ }
    return {
      transactions: D.transactions.map(function (t, i) { return Object.assign({ id: "t" + i }, t); }),
      budgets: Object.assign({}, D.budgets),
      goals: D.goals.map(function (g) { return Object.assign({}, g); }),
      bills: D.bills.map(function (b) { return Object.assign({}, b); })
    };
  }
  var state = loadState();
  function save() { try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) {} }

  var monthIdx = D.months.length - 1; // November 2026
  var filterText = "", filterCat = "semua";
  var notice = "";

  function rp(n) { return "Rp " + Math.round(n).toLocaleString("id-ID"); }
  function rpShort(n) {
    if (n >= 1000000) return "Rp " + (n / 1000000).toLocaleString("id-ID", { maximumFractionDigits: 1 }) + " jt";
    if (n >= 1000) return "Rp " + Math.round(n / 1000) + " rb";
    return rp(n);
  }
  function esc(s) {
    return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function catById(id) {
    for (var i = 0; i < D.categories.length; i++) if (D.categories[i].id === id) return D.categories[i];
    return { id: id, name: id === "gaji" ? "Pemasukan" : id, color: "#0f766e" };
  }
  function monthTx(month) { return state.transactions.filter(function (t) { return t.month === month; }); }
  function monthSum(month, type) {
    return monthTx(month).reduce(function (s, t) { return t.type === type ? s + t.amount : s; }, 0);
  }
  function currentMonth() { return D.months[monthIdx]; }
  function byCat(month) {
    var out = {};
    monthTx(month).forEach(function (t) {
      if (t.type !== "out") return;
      out[t.cat] = (out[t.cat] || 0) + t.amount;
    });
    return out;
  }
  function pct(part, whole) { return whole > 0 ? Math.round(part / whole * 100) : 0; }

  /* ---------- shared bits ---------- */
  function navActive(route) {
    document.querySelectorAll(".mainnav a").forEach(function (a) {
      a.classList.toggle("active", (a.getAttribute("data-route") || "") === route);
    });
    document.getElementById("month-label").textContent = D.monthNames[currentMonth()];
  }
  function statCard(label, value, sub, cls) {
    return "<div class=\"card stat " + (cls || "") + "\"><div class=\"label\">" + label + "</div>" +
      "<div class=\"value\">" + value + "</div><div class=\"sub\">" + sub + "</div></div>";
  }
  function txRow(t, showActions) {
    var c = catById(t.cat);
    var actions = showActions
      ? "<td class=\"num\"><button class=\"small secondary\" data-edit=\"" + t.id + "\" type=\"button\">Ubah</button> " +
        "<button class=\"small danger\" data-del=\"" + t.id + "\" type=\"button\">Hapus</button></td>" : "";
    var monthShort = D.monthNames[t.month].split(" ")[0].slice(0, 3);
    return "<tr><td>" + t.day + " " + monthShort + "</td><td>" + esc(t.desc) + "</td>" +
      "<td><span class=\"cat-dot\" style=\"background:" + c.color + "\"></span>" + esc(c.name) + "</td>" +
      "<td class=\"num " + (t.type === "in" ? "pos" : "neg") + "\">" + (t.type === "in" ? "+" : "−") + " " + rp(t.amount) + "</td>" + actions + "</tr>";
  }
  function txTable(list, showActions, emptyText) {
    if (!list.length) return "<p class=\"empty\">" + emptyText + "</p>";
    var head = "<tr><th>Tanggal</th><th>Keterangan</th><th>Kategori</th><th class=\"num\">Jumlah</th>" +
      (showActions ? "<th class=\"num\">Aksi</th>" : "") + "</tr>";
    return "<table><thead>" + head + "</thead><tbody>" + list.map(function (t) { return txRow(t, showActions); }).join("") + "</tbody></table>";
  }

  /* ---------- dashboard ---------- */
  function viewDashboard() {
    var m = currentMonth();
    var income = monthSum(m, "in"), spent = monthSum(m, "out"), left = income - spent;
    var totalBudget = Object.keys(state.budgets).reduce(function (s, k) { return s + state.budgets[k]; }, 0);
    var spentByCat = byCat(m);
    var slices = D.categories.map(function (c) {
      return { label: c.name, value: spentByCat[c.id] || 0, color: c.color };
    }).filter(function (s) { return s.value > 0; }).sort(function (a, b) { return b.value - a.value; });
    var recent = monthTx(m).slice().sort(function (a, b) { return b.day - a.day; }).slice(0, 8);
    var unpaid = state.bills.filter(function (b) { return !b.paid; });
    var trend = D.months.map(function (mm) {
      return { label: D.monthNames[mm].split(" ")[0].slice(0, 3), value: monthSum(mm, "out") };
    });
    var legend = slices.map(function (s) {
      return "<li><span><span class=\"cat-dot\" style=\"background:" + s.color + "\"></span>" + esc(s.label) +
        "</span><span>" + rpShort(s.value) + " · " + pct(s.value, spent) + "%</span></li>";
    }).join("");

    return "<h1>Dasbor " + D.monthNames[m] + "</h1>" +
      "<p class=\"lede\">Ringkasan uang Keluarga Santoso bulan ini: gaji masuk, belanja keluar, dan berapa yang masih bisa ditabung.</p>" +
      (notice ? "<div class=\"notice ok\">" + esc(notice) + "</div>" : "") +
      "<div class=\"grid cols-4\">" +
      statCard("Pemasukan", rp(income), "Gaji + honor desain lepas") +
      statCard("Pengeluaran", rp(spent), pct(spent, income) + "% dari pemasukan", spent > income * 0.8 ? "warn" : "") +
      statCard("Sisa bulan ini", rp(left), left >= 0 ? "Bisa ditabung" : "Melebihi pemasukan!", left >= 0 ? "good" : "bad") +
      statCard("Total anggaran", rp(totalBudget), "9 kategori · terpakai " + pct(spent, totalBudget) + "%") +
      "</div>" +
      "<div class=\"grid cols-2\" style=\"margin-top:16px\">" +
      "<section class=\"card\"><h2>Pengeluaran per kategori <a href=\"#/anggaran\">Lihat anggaran →</a></h2>" +
      "<div class=\"chart-wrap\">" + CH.donutChart(slices, "Total keluar", rpShort(spent)) +
      "<ul class=\"legend\" style=\"flex:1;min-width:200px\">" + legend + "</ul></div></section>" +
      "<section class=\"card\"><h2>Tren pengeluaran 3 bulan <a href=\"#/laporan\">Laporan lengkap →</a></h2>" +
      CH.barChart(trend, rpShort) +
      "<p class=\"hint\">November naik Rp 142.000 dibanding Oktober — belanja dapur dan listrik sedikit lebih tinggi, sementara makan di luar turun.</p></section>" +
      "</div>" +
      "<div class=\"grid cols-2\" style=\"margin-top:16px\">" +
      "<section class=\"card\"><h2>Transaksi terbaru <a href=\"#/transaksi\">Semua transaksi →</a></h2>" +
      txTable(recent, false, "Belum ada transaksi bulan ini.") + "</section>" +
      "<section class=\"card\"><h2>Tagihan belum dibayar <a href=\"#/tagihan\">Semua tagihan →</a></h2>" +
      (unpaid.length ? unpaid.map(function (b) {
        return "<div class=\"kv\"><span>" + esc(b.name) + " — jatuh tempo tgl " + b.due + "</span><strong>" + rp(b.amount) + "</strong></div>";
      }).join("") : "<p class=\"hint\">Semua tagihan bulan ini sudah lunas. Bagus!</p>") +
      "<p style=\"margin-top:12px\"><a class=\"btn\" href=\"#/transaksi\">+ Tambah transaksi</a></p></section>" +
      "</div>";
  }

  /* ---------- transactions ---------- */
  function viewTransactions() {
    var m = currentMonth();
    var list = monthTx(m).filter(function (t) {
      var okText = !filterText || t.desc.toLowerCase().indexOf(filterText) !== -1;
      var okCat = filterCat === "semua" || t.cat === filterCat || (filterCat === "gaji" && t.type === "in");
      return okText && okCat;
    }).sort(function (a, b) { return b.day - a.day; });
    var income = monthSum(m, "in"), spent = monthSum(m, "out");
    var catOptions = "<option value=\"semua\">Semua kategori</option>" +
      "<option value=\"gaji\"" + (filterCat === "gaji" ? " selected" : "") + ">Pemasukan</option>" +
      D.categories.map(function (c) {
        return "<option value=\"" + c.id + "\"" + (filterCat === c.id ? " selected" : "") + ">" + esc(c.name) + "</option>";
      }).join("");

    return "<h1>Transaksi — " + D.monthNames[m] + "</h1>" +
      "<p class=\"lede\">Semua uang masuk dan keluar bulan ini. Cari, saring per kategori, tambah, ubah, atau hapus — total di bawah langsung ikut berubah.</p>" +
      (notice ? "<div class=\"notice ok\">" + esc(notice) + "</div>" : "") +
      "<div class=\"grid cols-3\">" +
      statCard("Masuk", rp(income), monthTx(m).filter(function (t) { return t.type === "in"; }).length + " pemasukan") +
      statCard("Keluar", rp(spent), monthTx(m).filter(function (t) { return t.type === "out"; }).length + " pengeluaran") +
      statCard("Selisih", rp(income - spent), "Sisa untuk ditabung") +
      "</div>" +
      "<section class=\"card\" style=\"margin-top:16px\"><h2>Tambah transaksi baru</h2>" +
      "<form id=\"add-form\"><div class=\"form-grid\">" +
      "<div class=\"field\"><label for=\"f-desc\">Keterangan</label><input id=\"f-desc\" required maxlength=\"80\" placeholder=\"cth. Belanja mingguan Pasar Minggu\"></div>" +
      "<div class=\"field\"><label for=\"f-amount\">Jumlah (Rp)</label><input id=\"f-amount\" type=\"number\" min=\"1000\" step=\"1000\" required placeholder=\"250000\"></div>" +
      "<div class=\"field\"><label for=\"f-type\">Jenis</label><select id=\"f-type\"><option value=\"out\">Pengeluaran</option><option value=\"in\">Pemasukan</option></select></div>" +
      "<div class=\"field\"><label for=\"f-day\">Tanggal</label><input id=\"f-day\" type=\"number\" min=\"1\" max=\"31\" value=\"26\" required></div>" +
      "<div class=\"field\"><label for=\"f-cat\">Kategori</label><select id=\"f-cat\">" +
      D.categories.map(function (c) { return "<option value=\"" + c.id + "\">" + esc(c.name) + "</option>"; }).join("") +
      "</select></div>" +
      "</div><div class=\"form-actions\"><button type=\"submit\">Simpan transaksi</button>" +
      "<span class=\"hint\">Transaksi tersimpan di peramban dan langsung mengubah total bulan ini.</span></div></form></section>" +
      "<section class=\"card\"><h2>Daftar transaksi (" + list.length + ")</h2>" +
      "<div class=\"toolbar\"><input type=\"search\" id=\"f-search\" placeholder=\"Cari keterangan, mis. listrik, pasar…\" value=\"" + esc(filterText) + "\" aria-label=\"Cari transaksi\">" +
      "<select id=\"f-catfilter\" aria-label=\"Saring kategori\">" + catOptions + "</select>" +
      "<button class=\"secondary\" id=\"reset-data\" type=\"button\">Kembalikan data awal</button></div>" +
      txTable(list, true, "Tidak ada transaksi yang cocok. Ubah pencarian atau kategorinya.") +
      "</section>";
  }

  /* ---------- budgets ---------- */
  function viewBudgets() {
    var m = currentMonth();
    var spentByCat = byCat(m);
    var totalBudget = 0, totalSpent = 0;
    var rows = D.categories.map(function (c) {
      var b = state.budgets[c.id] || 0, s = spentByCat[c.id] || 0;
      totalBudget += b; totalSpent += s;
      var p = pct(s, b);
      var cls = s > b ? "over" : (p >= 80 ? "warnfill" : "");
      var flag = s > b ? " <span class=\"pill red\">Lewat " + rp(s - b) + "</span>"
        : (p >= 80 ? " <span class=\"pill amber\">Hampir habis</span>" : " <span class=\"pill green\">Aman</span>");
      return "<div class=\"budget-row\"><div><strong>" + esc(c.name) + "</strong>" + flag +
        "<div class=\"budget-meta\">Terpakai " + rp(s) + " dari " + rp(b) + " (" + p + "%)</div></div>" +
        "<div class=\"budget-amt\">" + rp(b) + "</div>" +
        "<div class=\"bar-track\" role=\"img\" aria-label=\"" + esc(c.name) + " terpakai " + p + " persen\"><div class=\"bar-fill " + cls + "\" style=\"width:" + Math.min(100, p) + "%\"></div></div>" +
        "<div class=\"field\" style=\"grid-column:1 / -1\"><label>Ubah anggaran " + esc(c.name) + " (Rp per bulan)</label>" +
        "<div style=\"display:flex;gap:8px\"><input type=\"number\" min=\"0\" step=\"50000\" value=\"" + b + "\" data-budget=\"" + c.id + "\" aria-label=\"Anggaran " + esc(c.name) + "\">" +
        "<button class=\"small\" type=\"button\" data-save-budget=\"" + c.id + "\">Simpan</button></div></div></div>";
    }).join("");
    return "<h1>Anggaran per Kategori — " + D.monthNames[m] + "</h1>" +
      "<p class=\"lede\">Setiap kategori punya batas belanja bulanan. Ubah angkanya kapan saja — bilah dan status langsung menyesuaikan dengan pengeluaran nyata bulan ini.</p>" +
      (notice ? "<div class=\"notice ok\">" + esc(notice) + "</div>" : "") +
      "<div class=\"grid cols-3\">" +
      statCard("Total anggaran", rp(totalBudget), "9 kategori") +
      statCard("Terpakai", rp(totalSpent), pct(totalSpent, totalBudget) + "% dari anggaran") +
      statCard("Sisa anggaran", rp(totalBudget - totalSpent), totalBudget - totalSpent >= 0 ? "Masih dalam batas" : "Anggaran terlampaui", totalBudget - totalSpent >= 0 ? "good" : "bad") +
      "</div>" +
      "<section class=\"card\" style=\"margin-top:16px\"><h2>Anggaran bulan ini</h2>" + rows + "</section>" +
      "<div class=\"tip\"><strong>Tips keluarga:</strong> kategori Sekolah Anak selalu paling besar karena SPP Raka Rp 1.850.000 ditambah les Rp 750.000. " +
      "Bila Belanja Dapur lewat batas, cek belanja mingguan di Pasar Minggu — biasanya ada camilan yang nyelip.</div>";
  }

  /* ---------- goals ---------- */
  function viewGoals() {
    var totalSaved = state.goals.reduce(function (s, g) { return s + g.saved; }, 0);
    var totalTarget = state.goals.reduce(function (s, g) { return s + g.target; }, 0);
    var cards = state.goals.map(function (g) {
      var p = pct(g.saved, g.target);
      return "<section class=\"card\"><div class=\"goal-head\"><strong>" + esc(g.name) + "</strong><span>" + p + "% tercapai</span></div>" +
        "<p class=\"hint\">" + esc(g.note) + "</p>" +
        "<div class=\"goal-progress\"><div class=\"bar-track\"><div class=\"bar-fill\" style=\"width:" + Math.min(100, p) + "%\"></div></div>" +
        "<div class=\"kv\"><span>Terkumpul</span><strong>" + rp(g.saved) + "</strong></div>" +
        "<div class=\"kv\"><span>Target</span><strong>" + rp(g.target) + "</strong></div>" +
        "<div class=\"kv\"><span>Kekurangan</span><strong>" + rp(Math.max(0, g.target - g.saved)) + "</strong></div></div>" +
        "<form class=\"goal-form\" data-goal=\"" + g.id + "\"><div class=\"form-grid\" style=\"grid-template-columns:1fr auto\">" +
        "<div class=\"field\"><label>Tambah tabungan (Rp)</label><input type=\"number\" min=\"10000\" step=\"10000\" value=\"500000\" required></div>" +
        "<div class=\"field\"><label>&nbsp;</label><button type=\"submit\">+ Tabung</button></div></div></form></section>";
    }).join("");
    return "<h1>Tujuan Tabungan</h1>" +
      "<p class=\"lede\">Empat hal yang sedang ditabung keluarga: dana darurat, liburan, DP rumah, dan laptop Raka. Tambah setoran dan lihat bilahnya bergerak.</p>" +
      (notice ? "<div class=\"notice ok\">" + esc(notice) + "</div>" : "") +
      "<div class=\"grid cols-3\">" +
      statCard("Total terkumpul", rp(totalSaved), pct(totalSaved, totalTarget) + "% dari semua target", "good") +
      statCard("Total target", rp(totalTarget), state.goals.length + " tujuan aktif") +
      statCard("Masih dibutuhkan", rp(totalTarget - totalSaved), "Dengan menabung Rp 2,5 jt/bulan, lunas ± 21 bulan") +
      "</div>" +
      "<div class=\"grid cols-2\" style=\"margin-top:16px\">" + cards + "</div>";
  }

  /* ---------- bills ---------- */
  function viewBills() {
    var m = currentMonth();
    var total = state.bills.reduce(function (s, b) { return s + b.amount; }, 0);
    var paidSum = state.bills.filter(function (b) { return b.paid; }).reduce(function (s, b) { return s + b.amount; }, 0);
    var rows = state.bills.slice().sort(function (a, b) { return a.due - b.due; }).map(function (b) {
      return "<tr><td>" + esc(b.name) + "</td><td class=\"num\">" + rp(b.amount) + "</td><td>Tgl " + b.due + " " +
        D.monthNames[m].split(" ")[0] + "</td><td>" + (b.paid
          ? "<span class=\"pill green\">Lunas</span>"
          : "<span class=\"pill amber\">Belum dibayar</span>") + "</td>" +
        "<td class=\"num\"><button class=\"small " + (b.paid ? "secondary" : "") + "\" type=\"button\" data-bill=\"" + b.id + "\">" +
        (b.paid ? "Batalkan lunas" : "Tandai lunas") + "</button></td></tr>";
    }).join("");
    return "<h1>Tagihan Rutin — " + D.monthNames[m] + "</h1>" +
      "<p class=\"lede\">Tagihan yang jatuh tempo setiap bulan. Tandai lunas begitu dibayar supaya tidak ada yang terlewat atau dibayar dua kali.</p>" +
      (notice ? "<div class=\"notice ok\">" + esc(notice) + "</div>" : "") +
      "<div class=\"grid cols-3\">" +
      statCard("Total tagihan", rp(total), state.bills.length + " tagihan rutin") +
      statCard("Sudah dibayar", rp(paidSum), state.bills.filter(function (b) { return b.paid; }).length + " dari " + state.bills.length + " lunas", "good") +
      statCard("Belum dibayar", rp(total - paidSum), state.bills.filter(function (b) { return !b.paid; }).length + " tagihan menunggu") +
      "</div>" +
      "<section class=\"card\" style=\"margin-top:16px\"><h2>Daftar tagihan</h2>" +
      "<table><thead><tr><th>Tagihan</th><th class=\"num\">Jumlah</th><th>Jatuh tempo</th><th>Status</th><th class=\"num\">Aksi</th></tr></thead>" +
      "<tbody>" + rows + "</tbody></table>" +
      "<p class=\"hint\">Tagihan listrik dan air mengikuti pemakaian; angka di atas adalah tagihan bulan berjalan.</p></section>";
  }

  /* ---------- report ---------- */
  function viewReport() {
    var m = currentMonth();
    var spentByCat = byCat(m);
    var top = D.categories.map(function (c) {
      return { name: c.name, value: spentByCat[c.id] || 0, color: c.color };
    }).sort(function (a, b) { return b.value - a.value; });
    var income = monthSum(m, "in"), spent = monthSum(m, "out");
    var trend = D.months.map(function (mm) {
      return { label: D.monthNames[mm].split(" ")[0], value: monthSum(mm, "out") };
    });
    var incomeTrend = D.months.map(function (mm) {
      return { label: D.monthNames[mm].split(" ")[0], value: monthSum(mm, "in") };
    });
    var topRows = top.filter(function (t) { return t.value > 0; }).map(function (t, i) {
      return "<tr><td>" + (i + 1) + "</td><td><span class=\"cat-dot\" style=\"background:" + t.color + "\"></span>" + esc(t.name) +
        "</td><td class=\"num\">" + rp(t.value) + "</td><td class=\"num\">" + pct(t.value, spent) + "%</td></tr>";
    }).join("");
    return "<h1>Laporan — " + D.monthNames[m] + "</h1>" +
      "<p class=\"lede\">Ringkasan tiga bulan terakhir: ke mana uang pergi, kategori mana yang paling besar, dan apa yang bisa dihemat bulan depan.</p>" +
      "<div class=\"grid cols-3\">" +
      statCard("Pemasukan", rp(income), "Bulan berjalan") +
      statCard("Pengeluaran", rp(spent), pct(spent, income) + "% dari pemasukan") +
      statCard("Tingkat tabungan", pct(income - spent, income) + "%", rp(income - spent) + " disisihkan", "good") +
      "</div>" +
      "<div class=\"grid cols-2\" style=\"margin-top:16px\">" +
      "<section class=\"card\"><h2>Pengeluaran 3 bulan terakhir</h2>" + CH.barChart(trend, rpShort) +
      "<p class=\"hint\">November naik Rp 142.000 dibanding Oktober — belanja dapur hampir menyentuh batas Rp 3.000.000, jadi itu kategori yang paling perlu dijaga.</p></section>" +
      "<section class=\"card\"><h2>Pemasukan 3 bulan terakhir</h2>" + CH.barChart(incomeTrend, rpShort) +
      "<p class=\"hint\">Honor desain Ibu Sari naik-turun mengikuti proyek; gaji Ayah tetap Rp 12.000.000 setiap bulan.</p></section>" +
      "</div>" +
      "<section class=\"card\"><h2>Kategori terbesar bulan ini</h2>" +
      "<table><thead><tr><th>#</th><th>Kategori</th><th class=\"num\">Jumlah</th><th class=\"num\">Bagian</th></tr></thead><tbody>" + topRows + "</tbody></table></section>" +
      "<section class=\"card\"><h2>Yang bisa dihemat bulan depan</h2>" +
      "<div class=\"tip\"><strong>Makan di luar Rp 314.000.</strong> Dua kali makan keluarga di luar bulan ini; memasak dua kali lagi di rumah menghemat sekitar Rp 150.000.</div>" +
      "<div class=\"tip\"><strong>Transport Rp 882.000.</strong> Bensin dua kali isi penuh plus tol antar-jemput. Berbagi antar-jemput dengan tetangga bisa memangkas satu kali isi bensin.</div>" +
      "<div class=\"tip\"><strong>Hiburan Rp 438.000.</strong> Masih dalam anggaran Rp 500.000 — pertahankan, keluarga butuh hiburan.</div></section>";
  }

  /* ---------- router & events ---------- */
  var VIEWS = { "": viewDashboard, transaksi: viewTransactions, anggaran: viewBudgets, tujuan: viewGoals, tagihan: viewBills, laporan: viewReport };

  function render() {
    var route = (location.hash || "#/").replace(/^#\//, "").split("?")[0];
    if (!VIEWS[route]) route = "";
    navActive(route);
    document.getElementById("view").innerHTML = VIEWS[route]();
    bindView(route);
    window.scrollTo(0, 0);
  }

  function bindView(route) {
    var view = document.getElementById("view");

    view.querySelectorAll("[data-del]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-del");
        var t = state.transactions.find(function (x) { return x.id === id; });
        state.transactions = state.transactions.filter(function (x) { return x.id !== id; });
        save();
        notice = t ? "Transaksi \"" + t.desc + "\" (" + rp(t.amount) + ") dihapus. Total bulan ini diperbarui." : "Transaksi dihapus.";
        render();
      });
    });

    view.querySelectorAll("[data-edit]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-edit");
        var t = state.transactions.find(function (x) { return x.id === id; });
        if (!t) return;
        var amt = window.prompt("Jumlah baru untuk \"" + t.desc + "\" (Rp):", String(t.amount));
        if (amt === null) return;
        var n = parseInt(String(amt).replace(/[^0-9]/g, ""), 10);
        if (!n || n <= 0) { window.alert("Masukkan jumlah rupiah yang valid."); return; }
        t.amount = n;
        save();
        notice = "Jumlah \"" + t.desc + "\" diubah menjadi " + rp(n) + ".";
        render();
      });
    });

    var form = document.getElementById("add-form");
    if (form) {
      form.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var desc = document.getElementById("f-desc").value.trim();
        var amount = parseInt(document.getElementById("f-amount").value, 10);
        var type = document.getElementById("f-type").value;
        var day = parseInt(document.getElementById("f-day").value, 10);
        var cat = document.getElementById("f-cat").value;
        if (!desc || !amount || amount <= 0 || !day || day < 1 || day > 31) {
          window.alert("Lengkapi semua isian dengan benar."); return;
        }
        state.transactions.push({
          id: "t" + Date.now(), month: currentMonth(), day: day, desc: desc,
          cat: type === "in" ? "gaji" : cat, type: type, amount: amount
        });
        save();
        notice = "Transaksi \"" + desc + "\" (" + rp(amount) + ") ditambahkan ke " + D.monthNames[currentMonth()] + ".";
        render();
      });
    }

    var search = document.getElementById("f-search");
    if (search) {
      search.addEventListener("input", function () { filterText = search.value.trim().toLowerCase(); renderKeepFocus("f-search", search.selectionStart); });
    }
    var catFilter = document.getElementById("f-catfilter");
    if (catFilter) {
      catFilter.addEventListener("change", function () { filterCat = catFilter.value; render(); });
    }
    var reset = document.getElementById("reset-data");
    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Kembalikan semua data ke angka awal Keluarga Santoso? Perubahan Anda akan hilang.")) return;
        localStorage.removeItem(STORE_KEY);
        state = loadState();
        filterText = ""; filterCat = "semua";
        notice = "Data dikembalikan ke angka awal.";
        render();
      });
    }

    view.querySelectorAll("[data-save-budget]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var id = btn.getAttribute("data-save-budget");
        var input = view.querySelector("input[data-budget=\"" + id + "\"]");
        var n = parseInt(input.value, 10);
        if (isNaN(n) || n < 0) { window.alert("Masukkan anggaran yang valid."); return; }
        state.budgets[id] = n;
        save();
        notice = "Anggaran " + catById(id).name + " diubah menjadi " + rp(n) + " per bulan.";
        render();
      });
    });

    view.querySelectorAll(".goal-form").forEach(function (f) {
      f.addEventListener("submit", function (ev) {
        ev.preventDefault();
        var id = f.getAttribute("data-goal");
        var g = state.goals.find(function (x) { return x.id === id; });
        var n = parseInt(f.querySelector("input").value, 10);
        if (!g || !n || n <= 0) { window.alert("Masukkan jumlah tabungan yang valid."); return; }
        g.saved += n;
        save();
        notice = "Berhasil menabung " + rp(n) + " ke \"" + g.name + "\" — kini " + rp(g.saved) + " dari target " + rp(g.target) + " (" + pct(g.saved, g.target) + "%).";
        render();
      });
    });

    view.querySelectorAll("[data-bill]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var b = state.bills.find(function (x) { return x.id === btn.getAttribute("data-bill"); });
        if (!b) return;
        b.paid = !b.paid;
        save();
        notice = b.paid ? "Tagihan \"" + b.name + "\" ditandai lunas." : "Tagihan \"" + b.name + "\" dikembalikan menjadi belum dibayar.";
        render();
      });
    });
  }

  function renderKeepFocus(id, pos) {
    render();
    var el = document.getElementById(id);
    if (el) { el.focus(); try { el.setSelectionRange(pos, pos); } catch (e) {} }
  }

  document.getElementById("month-prev").addEventListener("click", function () {
    monthIdx = (monthIdx - 1 + D.months.length) % D.months.length;
    notice = "";
    render();
  });
  document.getElementById("month-next").addEventListener("click", function () {
    monthIdx = (monthIdx + 1) % D.months.length;
    notice = "";
    render();
  });
  window.addEventListener("hashchange", function () { notice = ""; render(); });

  render();
})();
