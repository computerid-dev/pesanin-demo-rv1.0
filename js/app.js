/* Pesanin - simulator pesan makanan. Semua data lokal, tidak ada pengiriman nyata. */
(function () {
  "use strict";

  var DATA = window.PESANIN_DATA;
  var KEY = "pesanin_v1";
  var SERVICE_FEE = 2000;
  var STAGES = [
    { t: "Menunggu restoran", d: "Restoran lagi melihat pesananmu.", ms: 6000 },
    { t: "Sedang dimasak", d: "Dapur lagi sibuk, sabar ya.", ms: 12000 },
    { t: "Driver menuju restoran", d: "Driver sedang menjemput pesananmu.", ms: 8000 },
    { t: "Pesanan diantar", d: "Driver sedang menuju alamatmu.", ms: 14000 }
  ];
  var VOUCHERS = {
    HALU10: { label: "Diskon 10% (maks Rp15.000), min belanja Rp30.000", min: 30000 },
    GRATISONGKIR: { label: "Potongan ongkir maks Rp10.000, min belanja Rp25.000", min: 25000 },
    PESANIN5: { label: "Potongan Rp5.000, min belanja Rp20.000", min: 20000 }
  };

  /* ---------- util ---------- */
  var viewEl = document.getElementById("view");
  function rupiah(n) { return "Rp" + Math.round(n).toLocaleString("id-ID"); }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
  function findResto(id) { return DATA.restos.filter(function (r) { return r.id === id; })[0]; }
  function initials(name) { return name.split(" ").slice(0, 2).map(function (w) { return w[0]; }).join("").toUpperCase(); }

  /* ---------- state ---------- */
  function defaults() {
    return {
      user: { name: "Kak", address: "Jl. Halu Raya No. 17", saldo: 100000, speed: 1 },
      cart: { restoId: null, items: {}, note: "", pay: "pay" },
      orders: [],
      voucher: ""
    };
  }
  function load() {
    try {
      var raw = JSON.parse(localStorage.getItem(KEY));
      if (raw && raw.user && raw.cart) {
        var d = defaults();
        return { user: Object.assign(d.user, raw.user), cart: Object.assign(d.cart, raw.cart), orders: raw.orders || [], voucher: raw.voucher || "" };
      }
    } catch (e) { /* abaikan, pakai default */ }
    return defaults();
  }
  var state = load();
  function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage penuh/diblokir */ } }

  /* ---------- keranjang ---------- */
  function cartCount() { var n = 0; for (var k in state.cart.items) n += state.cart.items[k]; return n; }
  function cartLines() {
    var r = findResto(state.cart.restoId);
    if (!r) return [];
    return r.menu.filter(function (m) { return state.cart.items[m.id]; }).map(function (m) {
      return { id: m.id, name: m.name, price: m.price, qty: state.cart.items[m.id] };
    });
  }
  function calc() {
    var r = findResto(state.cart.restoId);
    var lines = cartLines();
    var subtotal = lines.reduce(function (s, l) { return s + l.price * l.qty; }, 0);
    var ongkir = r ? Math.max(5000, Math.round((r.dist * 2500) / 500) * 500) : 0;
    var diskon = 0, vMsg = "", vOk = false, code = state.voucher;
    if (code) {
      var v = VOUCHERS[code];
      if (!v) vMsg = "Kode voucher tidak dikenal.";
      else if (subtotal < v.min) vMsg = "Belanja belum memenuhi minimum untuk " + code + ".";
      else {
        vOk = true;
        if (code === "HALU10") diskon = Math.min(15000, Math.round(subtotal * 0.1));
        if (code === "GRATISONGKIR") diskon = Math.min(10000, ongkir);
        if (code === "PESANIN5") diskon = 5000;
        vMsg = "Voucher " + code + " terpasang.";
      }
    }
    var total = Math.max(0, subtotal + ongkir + SERVICE_FEE - diskon);
    return { resto: r, lines: lines, subtotal: subtotal, ongkir: ongkir, fee: SERVICE_FEE, diskon: diskon, total: total, vMsg: vMsg, vOk: vOk };
  }
  function addItem(rid, mid) {
    if (state.cart.restoId && state.cart.restoId !== rid && cartCount() > 0) {
      modal("Ganti restoran?", "Keranjangmu masih berisi menu dari restoran lain. Kosongkan dulu?", [
        { t: "Batal" },
        { t: "Kosongkan dan lanjut", cls: "brand", fn: function () {
          state.cart = { restoId: rid, items: {}, note: "", pay: state.cart.pay };
          state.cart.items[mid] = 1; save(); rerender();
        } }
      ]);
      return;
    }
    state.cart.restoId = rid;
    state.cart.items[mid] = (state.cart.items[mid] || 0) + 1;
    save(); rerender();
  }
  function subItem(mid) {
    if (!state.cart.items[mid]) return;
    state.cart.items[mid] -= 1;
    if (state.cart.items[mid] <= 0) delete state.cart.items[mid];
    if (cartCount() === 0) { state.cart.restoId = null; state.cart.note = ""; }
    save(); rerender();
  }

  /* ---------- progres pesanan ---------- */
  function progress(o) {
    if (o.cancelled) return { idx: -1, frac: 0, done: false };
    var el = (Date.now() - o.createdAt) / o.speed, acc = 0;
    for (var i = 0; i < STAGES.length; i++) {
      if (el < acc + STAGES[i].ms) return { idx: i, frac: (el - acc) / STAGES[i].ms, done: false };
      acc += STAGES[i].ms;
    }
    return { idx: STAGES.length, frac: 1, done: true };
  }
  function overall(o) {
    var total = STAGES.reduce(function (s, x) { return s + x.ms; }, 0);
    return Math.min(1, ((Date.now() - o.createdAt) / o.speed) / total);
  }
  function statusLabel(o) {
    if (o.cancelled) return { t: "Dibatalkan", c: "bad" };
    var p = progress(o);
    if (p.done) return { t: "Sampai (simulasi)", c: "" };
    return { t: STAGES[p.idx].t, c: "warn" };
  }
  function pointOnPath(pts, f) {
    var lens = [], total = 0, i;
    for (i = 0; i < pts.length - 1; i++) {
      var l = Math.hypot(pts[i + 1][0] - pts[i][0], pts[i + 1][1] - pts[i][1]);
      lens.push(l); total += l;
    }
    var target = Math.max(0, Math.min(1, f)) * total, acc = 0;
    for (i = 0; i < lens.length; i++) {
      if (target <= acc + lens[i]) {
        var t = (target - acc) / lens[i];
        return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * t, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * t];
      }
      acc += lens[i];
    }
    return pts[pts.length - 1];
  }
  var PATH_TO_RESTO = [[250, 140], [110, 140], [40, 110]];
  var PATH_TO_HOME = [[40, 110], [150, 110], [150, 40], [260, 40]];

  function mapSvg(o, p) {
    var dot = null;
    if (!o.cancelled && !p.done) {
      if (p.idx === 2) dot = pointOnPath(PATH_TO_RESTO, p.frac);
      else if (p.idx === 3) dot = pointOnPath(PATH_TO_HOME, p.frac);
    }
    var grid = "";
    for (var x = 20; x < 300; x += 40) grid += '<line x1="' + x + '" y1="0" x2="' + x + '" y2="160" stroke="#ddd" stroke-width="2"/>';
    for (var y = 20; y < 160; y += 40) grid += '<line x1="0" y1="' + y + '" x2="300" y2="' + y + '" stroke="#ddd" stroke-width="2"/>';
    var route = "M" + PATH_TO_HOME.map(function (q) { return q.join(","); }).join(" L");
    return '<svg class="map" viewBox="0 0 300 160" role="img" aria-label="Peta simulasi pengantaran">' + grid +
      '<path d="' + route + '" fill="none" stroke="#000" stroke-width="4" stroke-dasharray="8 6"/>' +
      '<rect x="28" y="98" width="24" height="24" fill="#FFD93D" stroke="#000" stroke-width="3"/><text x="40" y="115" text-anchor="middle" font-size="14" font-weight="900">R</text>' +
      '<rect x="248" y="28" width="24" height="24" fill="#6BCB77" stroke="#000" stroke-width="3"/><text x="260" y="45" text-anchor="middle" font-size="14" font-weight="900">K</text>' +
      (dot ? '<circle cx="' + dot[0].toFixed(1) + '" cy="' + dot[1].toFixed(1) + '" r="10" fill="#FF5A36" stroke="#000" stroke-width="3"/><text x="' + dot[0].toFixed(1) + '" y="' + (dot[1] + 4).toFixed(1) + '" text-anchor="middle" font-size="11" font-weight="900">D</text>' : "") +
      "</svg>";
  }

  /* ---------- tampilan ---------- */
  var app = { stack: [], view: { name: "home", param: null }, q: "", cat: "Semua" };
  var views = {};

  function go(name, param) { app.stack.push(app.view); app.view = { name: name, param: param }; render(); }
  function back() { var p = app.stack.pop(); if (p) { app.view = p; render(); } }
  function tab(name) { app.stack = []; app.view = { name: name, param: null }; render(); }
  function rerender() { var y = viewEl.scrollTop; render(); viewEl.scrollTop = y; }

  function render() {
    var v = views[app.view.name];
    var out = v.build(app.view.param);
    document.getElementById("title").textContent = out.title;
    viewEl.innerHTML = out.html;
    document.getElementById("back").hidden = app.stack.length === 0;
    var n = cartCount(), b = document.getElementById("cartBadge");
    b.hidden = n === 0; b.textContent = n;
    var root = { home: "home", resto: "home", cart: "home", orders: "orders", track: "orders", profile: "profile" }[app.view.name];
    Array.prototype.forEach.call(document.querySelectorAll(".tab"), function (t) { t.classList.toggle("active", t.getAttribute("data-tab") === root); });
    if (v.after) v.after(app.view.param);
    viewEl.scrollTop = 0;
  }

  /* beranda */
  function restoListHtml() {
    var q = app.q.trim().toLowerCase();
    var list = DATA.restos.filter(function (r) {
      var okCat = app.cat === "Semua" || r.cat === app.cat;
      var okQ = !q || r.name.toLowerCase().indexOf(q) > -1 || r.menu.some(function (m) { return m.name.toLowerCase().indexOf(q) > -1; });
      return okCat && okQ;
    });
    if (!list.length) return '<div class="empty">Tidak ada restoran yang cocok. Coba kata kunci lain.</div>';
    return list.map(function (r) {
      return '<div class="card resto" data-act="open-resto" data-r="' + r.id + '" tabindex="0">' +
        '<div class="thumb" style="background:' + r.color + '">' + esc(initials(r.name)) + "</div>" +
        '<div class="info"><h3>' + esc(r.name) + '</h3><div class="muted">' + esc(r.cat) + " | " + r.dist + " km | " + r.eta + ' mnt</div>' +
        '<div style="margin-top:6px"><span class="tag warn">&#9733; ' + r.rating + "</span></div></div></div>";
    }).join("");
  }
  views.home = {
    build: function () {
      var chips = DATA.categories.map(function (c) {
        return '<button class="chip' + (c === app.cat ? " active" : "") + '" data-act="cat" data-c="' + c + '">' + c + "</button>";
      }).join("");
      return { title: "Pesanin", html:
        '<div class="notice">MODE SIMULASI: tidak ada makanan yang dikirim dan tidak ada uang asli yang dipakai.</div>' +
        '<div class="card"><div class="muted">Dikirim ke</div><div class="row"><b>' + esc(state.user.address) + '</b><button class="btn small" data-act="to-profile">Ubah</button></div></div>' +
        '<input id="q" type="search" placeholder="Cari restoran atau menu" value="' + esc(app.q) + '" aria-label="Cari">' +
        '<div style="height:12px"></div><div class="chips">' + chips + "</div>" +
        '<div class="card" style="background:#FFD93D"><b>Voucher:</b> HALU10, GRATISONGKIR, PESANIN5<div class="muted">Masukkan kode di halaman keranjang.</div></div>' +
        '<div id="list">' + restoListHtml() + "</div>" };
    }
  };

  /* halaman restoran */
  views.resto = {
    build: function (rid) {
      var r = findResto(rid), inThis = state.cart.restoId === rid;
      var items = r.menu.map(function (m) {
        var q = inThis ? (state.cart.items[m.id] || 0) : 0;
        var ctl = q
          ? '<div class="qty"><button data-act="sub" data-m="' + m.id + '" aria-label="Kurangi">-</button><span>' + q + '</span><button data-act="add" data-r="' + r.id + '" data-m="' + m.id + '" aria-label="Tambah">+</button></div>'
          : '<button class="btn small" data-act="add" data-r="' + r.id + '" data-m="' + m.id + '">Tambah</button>';
        return '<div class="menu-item"><div><b>' + esc(m.name) + '</b><div class="muted">' + esc(m.desc) + '</div><div class="price">' + rupiah(m.price) + "</div></div>" + ctl + "</div>";
      }).join("");
      var bar = "";
      if (inThis && cartCount() > 0) {
        bar = '<div class="cartbar"><button class="btn brand block" data-act="open-cart">Lihat keranjang (' + cartCount() + ") | " + rupiah(calc().subtotal) + "</button></div>";
      }
      return { title: r.name, html:
        '<div class="hero" style="background:' + r.color + '">' + esc(initials(r.name)) + "</div>" +
        '<div class="card"><div class="muted">' + esc(r.cat) + " | " + r.dist + " km | estimasi " + r.eta + ' mnt | <b>&#9733; ' + r.rating + "</b></div></div>" +
        '<div class="card">' + items + "</div>" + bar };
    }
  };

  /* keranjang */
  views.cart = {
    build: function () {
      var c = calc();
      if (!c.lines.length) {
        return { title: "Keranjang", html: '<div class="empty">Keranjangmu masih kosong.<br><br><button class="btn" data-act="to-home">Cari makanan</button></div>' };
      }
      var lines = c.lines.map(function (l) {
        return '<div class="menu-item"><div><b>' + esc(l.name) + '</b><div class="price">' + rupiah(l.price) + '</div></div>' +
          '<div class="qty"><button data-act="sub" data-m="' + l.id + '" aria-label="Kurangi">-</button><span>' + l.qty + '</span><button data-act="add" data-r="' + c.resto.id + '" data-m="' + l.id + '" aria-label="Tambah">+</button></div></div>';
      }).join("");
      var pays = [["pay", "PesaninPay (saldo " + rupiah(state.user.saldo) + ")"], ["cod", "Bayar di tempat (tunai)"], ["trf", "Transfer virtual"]].map(function (p) {
        return '<label class="pay-opt' + (state.cart.pay === p[0] ? " on" : "") + '" style="margin:0 0 8px"><input type="radio" name="pay" value="' + p[0] + '" ' + (state.cart.pay === p[0] ? "checked" : "") + "> " + p[1] + "</label>";
      }).join("");
      var vtag = state.voucher ? '<div class="muted" style="margin-top:6px">' + esc(c.vMsg) + "</div>" : "";
      return { title: "Keranjang", html:
        '<div class="card"><h3>' + esc(c.resto.name) + "</h3>" + lines + "</div>" +
        '<div class="card"><div class="muted">Alamat antar</div><b>' + esc(state.user.address) + '</b>' +
        '<label for="note">Catatan untuk restoran</label><textarea id="note" maxlength="200" placeholder="Contoh: sambal dipisah">' + esc(state.cart.note) + "</textarea></div>" +
        '<div class="card"><label for="vcode" style="margin-top:0">Kode voucher</label><div class="row"><input id="vcode" placeholder="HALU10" value="' + esc(state.voucher) + '" style="text-transform:uppercase"><button class="btn small" data-act="voucher">Pakai</button></div>' + vtag + "</div>" +
        '<div class="card"><h3>Pembayaran</h3>' + pays + "</div>" +
        '<div class="card"><div class="sum-row"><span>Subtotal</span><span>' + rupiah(c.subtotal) + '</span></div>' +
        '<div class="sum-row"><span>Ongkir</span><span>' + rupiah(c.ongkir) + '</span></div>' +
        '<div class="sum-row"><span>Biaya layanan</span><span>' + rupiah(c.fee) + "</span></div>" +
        (c.diskon ? '<div class="sum-row"><span>Diskon</span><span>-' + rupiah(c.diskon) + "</span></div>" : "") +
        '<div class="sum-row total"><span>Total</span><span>' + rupiah(c.total) + "</span></div></div>" +
        '<button class="btn brand block" data-act="order">Pesan sekarang (simulasi)</button>' };
    }
  };

  function placeOrder() {
    var c = calc();
    if (!c.lines.length) return;
    if (!state.user.address.trim()) { toast("Isi alamat dulu di Profil."); return; }
    if (state.cart.pay === "pay" && state.user.saldo < c.total) {
      modal("Saldo kurang", "Saldo PesaninPay " + rupiah(state.user.saldo) + " tidak cukup untuk " + rupiah(c.total) + ". Isi saldo halu atau pilih metode lain.", [
        { t: "Tutup" }, { t: "Ke Profil", cls: "green", fn: function () { tab("profile"); } }
      ]);
      return;
    }
    if (state.cart.pay === "pay") state.user.saldo -= c.total;
    var o = {
      id: "PSN" + Date.now().toString(36).toUpperCase(),
      restoId: c.resto.id, restoName: c.resto.name,
      items: c.lines, subtotal: c.subtotal, ongkir: c.ongkir, fee: c.fee, diskon: c.diskon, total: c.total,
      pay: state.cart.pay, address: state.user.address, note: state.cart.note,
      createdAt: Date.now(), speed: state.user.speed,
      driver: { name: pick(DATA.drivers), plate: "L " + (1000 + Math.floor(Math.random() * 8999)) + " " + pick(["AB", "KD", "RT", "XY", "MN"]), vehicle: pick(["Honda Beat", "Yamaha NMAX", "Honda Vario", "Suzuki Address"]) },
      chat: [], lastIdx: 0, greeted: false, doneMsg: false, completed: false, cancelled: false, rating: 0
    };
    state.orders.unshift(o);
    state.cart = { restoId: null, items: {}, note: "", pay: state.cart.pay };
    state.voucher = "";
    save();
    app.stack = []; app.view = { name: "orders", param: null };
    go("track", o.id);
    toast("Pesanan dibuat (simulasi).");
  }

  /* daftar pesanan */
  function ordersListHtml() {
    if (!state.orders.length) return '<div class="empty">Belum ada pesanan. Yuk pesan sesuatu.</div>';
    return state.orders.map(function (o) {
      var s = statusLabel(o);
      return '<div class="card" data-act="open-track" data-o="' + o.id + '" style="cursor:pointer" tabindex="0">' +
        '<div class="row"><b>' + esc(o.restoName) + '</b><span class="tag ' + s.c + '">' + s.t + '</span></div>' +
        '<div class="muted">' + o.items.map(function (i) { return i.qty + "x " + esc(i.name); }).join(", ") + "</div>" +
        '<div class="row" style="margin-top:6px"><span class="muted">' + new Date(o.createdAt).toLocaleString("id-ID") + '</span><span class="price">' + rupiah(o.total) + "</span></div></div>";
    }).join("");
  }
  views.orders = { build: function () { return { title: "Pesanan", html: '<div id="olist">' + ordersListHtml() + "</div>" }; } };

  /* lacak pesanan */
  function findOrder(id) { return state.orders.filter(function (o) { return o.id === id; })[0]; }
  function trackHtml(o) {
    var p = progress(o), head, sub, steps = "";
    if (o.cancelled) { head = "Pesanan dibatalkan"; sub = "Saldo dikembalikan jika memakai PesaninPay."; }
    else if (p.done) { head = "Pesanan sampai (simulasi)"; sub = "Tidak ada makanan sungguhan. Selamat menikmati halunya!"; }
    else { head = STAGES[p.idx].t; sub = STAGES[p.idx].d; }
    if (!o.cancelled) {
      steps = '<ul class="steps">' + STAGES.map(function (s, i) {
        var cls = p.done || i < p.idx ? "done" : (i === p.idx ? "now" : "");
        return '<li class="' + cls + '"><span class="dot"></span><span>' + s.t + "</span></li>";
      }).join("") + '<li class="' + (p.done ? "done" : "") + '"><span class="dot"></span><span>Sampai</span></li></ul>';
    }
    var driver = (!o.cancelled && p.idx >= 2) || p.done
      ? '<div class="muted" style="margin-top:10px">Driver: <b>' + esc(o.driver.name) + "</b> | " + esc(o.driver.vehicle) + " | " + esc(o.driver.plate) + "</div>" : "";
    return '<h2>' + head + '</h2><div class="muted">' + sub + "</div>" +
      (o.cancelled ? "" : '<div class="bar"><i style="width:' + Math.round(overall(o) * 100) + '%"></i></div>') +
      steps + driver + '<div style="margin-top:12px">' + mapSvg(o, p) + "</div>";
  }
  function chatHtml(o) {
    var p = progress(o);
    if (o.cancelled) return "";
    if (p.idx < 2 && !p.done) return '<div class="card"><h3>Chat driver</h3><div class="muted">Chat aktif setelah driver ditemukan.</div></div>';
    var msgs = o.chat.map(function (m) { return '<div class="msg ' + m.from + '">' + esc(m.text) + "</div>"; }).join("");
    var quick = ["Tolong taruh di depan pintu", "Sudah sampai mana?", "Terima kasih"].map(function (t) {
      return '<button class="chip" data-act="quick" data-t="' + esc(t) + '">' + esc(t) + "</button>";
    }).join("");
    return '<div class="card"><h3>Chat driver</h3><div class="chat-box" id="chatbox">' + (msgs || '<div class="muted">Belum ada pesan.</div>') + "</div>" +
      '<div class="chips">' + quick + '</div><div class="row"><input id="chatin" maxlength="120" placeholder="Tulis pesan" aria-label="Pesan"><button class="btn small" data-act="send">Kirim</button></div></div>';
  }
  function actionHtml(o) {
    var p = progress(o), h = "";
    if (!o.cancelled && p.idx === 0) h += '<button class="btn danger block" data-act="cancel" style="margin-bottom:12px">Batalkan pesanan</button>';
    if (p.done) {
      var stars = [1, 2, 3, 4, 5].map(function (n) { return '<button data-act="rate" data-n="' + n + '" class="' + (o.rating >= n ? "on" : "") + '" aria-label="' + n + ' bintang">' + n + "</button>"; }).join("");
      h += '<div class="card"><h3>Beri rating</h3><div class="stars">' + stars + "</div>" + (o.rating ? '<div class="muted">Terima kasih atas ratingnya.</div>' : "") + "</div>";
    }
    if (p.done || o.cancelled) h += '<button class="btn green block" data-act="reorder" style="margin-bottom:12px">Pesan lagi</button>';
    return h;
  }
  views.track = {
    build: function (id) {
      var o = findOrder(id);
      if (!o) return { title: "Pesanan", html: '<div class="empty">Pesanan tidak ditemukan.</div>' };
      var payName = { pay: "PesaninPay", cod: "Tunai di tempat", trf: "Transfer virtual" }[o.pay];
      var items = o.items.map(function (i) { return '<div class="sum-row"><span>' + i.qty + "x " + esc(i.name) + "</span><span>" + rupiah(i.price * i.qty) + "</span></div>"; }).join("");
      return { title: "Lacak " + o.id, html:
        '<div class="card" id="trk">' + trackHtml(o) + "</div>" +
        '<div id="act">' + actionHtml(o) + "</div>" +
        '<div id="chat">' + chatHtml(o) + "</div>" +
        '<div class="card"><h3>' + esc(o.restoName) + "</h3>" + items +
        '<div class="sum-row"><span>Ongkir</span><span>' + rupiah(o.ongkir) + '</span></div><div class="sum-row"><span>Biaya layanan</span><span>' + rupiah(o.fee) + "</span></div>" +
        (o.diskon ? '<div class="sum-row"><span>Diskon</span><span>-' + rupiah(o.diskon) + "</span></div>" : "") +
        '<div class="sum-row total"><span>Total</span><span>' + rupiah(o.total) + '</span></div>' +
        '<div class="muted" style="margin-top:8px">Bayar: ' + payName + "<br>Alamat: " + esc(o.address) + (o.note ? "<br>Catatan: " + esc(o.note) : "") + "</div></div>" };
    },
    after: function () { scrollChat(); }
  };
  function scrollChat() { var b = document.getElementById("chatbox"); if (b) b.scrollTop = b.scrollHeight; }
  function refreshTrackParts(o, withChat) {
    var t = document.getElementById("trk"), a = document.getElementById("act"), c = document.getElementById("chat");
    if (t) t.innerHTML = trackHtml(o);
    if (a && a.getAttribute("data-s") !== JSON.stringify([progress(o).idx, o.rating])) {
      a.innerHTML = actionHtml(o); a.setAttribute("data-s", JSON.stringify([progress(o).idx, o.rating]));
    }
    if (c && withChat) { var keep = (document.getElementById("chatin") || {}).value || ""; c.innerHTML = chatHtml(o); var ci = document.getElementById("chatin"); if (ci) ci.value = keep; scrollChat(); }
  }
  function driverSay(o, text) {
    o.chat.push({ from: "driver", text: text }); save();
    if (app.view.name === "track" && app.view.param === o.id) refreshTrackParts(o, true);
  }

  /* profil */
  var installEvent = null;
  views.profile = {
    build: function () {
      var u = state.user;
      return { title: "Profil", html:
        '<div class="card"><h3>Akun</h3><label for="pname">Nama</label><input id="pname" maxlength="30" value="' + esc(u.name) + '">' +
        '<label for="paddr">Alamat antar</label><textarea id="paddr" maxlength="120">' + esc(u.address) + '</textarea>' +
        '<label for="pspeed">Kecepatan simulasi</label><select id="pspeed">' +
        [["0.5", "Cepat (2x)"], ["1", "Normal"], ["2", "Santai (0,5x)"]].map(function (s) { return '<option value="' + s[0] + '"' + (String(u.speed) === s[0] ? " selected" : "") + ">" + s[1] + "</option>"; }).join("") +
        '</select><div style="height:12px"></div><button class="btn green block" data-act="save-profile">Simpan profil</button></div>' +
        '<div class="card"><h3>PesaninPay (halu)</h3><div class="price" style="font-size:22px">' + rupiah(u.saldo) + '</div><div class="muted">Saldo hanya simulasi, bukan uang asli.</div>' +
        '<div class="row" style="margin-top:10px;flex-wrap:wrap"><button class="btn small" data-act="topup" data-n="50000">+50rb</button><button class="btn small" data-act="topup" data-n="100000">+100rb</button><button class="btn small" data-act="topup" data-n="500000">+500rb</button></div></div>' +
        '<div class="card"><h3>Tentang</h3><div class="muted">Pesanin adalah simulator pesan makanan. Restoran, driver, dan pesanan semuanya fiktif. Data tersimpan di perangkat ini saja.</div>' +
        '<div style="height:12px"></div>' + (installEvent ? '<button class="btn block" data-act="install" style="margin-bottom:10px">Pasang aplikasi</button>' : "") +
        '<button class="btn danger block" data-act="reset">Hapus semua data</button></div>' };
    }
  };

  /* ---------- toast + modal ---------- */
  var toastTimer;
  function toast(msg) {
    var t = document.getElementById("toast");
    t.textContent = msg; t.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
  }
  var modalActions = [];
  function modal(title, msg, actions) {
    modalActions = actions;
    var m = document.getElementById("modal");
    m.innerHTML = '<div class="modal-box" role="dialog" aria-modal="true"><h3>' + esc(title) + "</h3><div>" + esc(msg) + '</div><div class="modal-actions">' +
      actions.map(function (a, i) { return '<button class="btn small ' + (a.cls || "") + '" data-modal="' + i + '">' + esc(a.t) + "</button>"; }).join("") + "</div></div>";
    m.hidden = false;
  }
  function closeModal() { document.getElementById("modal").hidden = true; }

  /* ---------- event ---------- */
  document.getElementById("modal").addEventListener("click", function (e) {
    var b = e.target.closest("[data-modal]");
    if (!b) return;
    var a = modalActions[+b.getAttribute("data-modal")];
    closeModal();
    if (a && a.fn) a.fn();
  });
  document.getElementById("nav").addEventListener("click", function (e) {
    var b = e.target.closest("[data-tab]"); if (b) tab(b.getAttribute("data-tab"));
  });
  document.getElementById("top").addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (!b) return;
    if (b.getAttribute("data-act") === "back") back();
    if (b.getAttribute("data-act") === "open-cart") go("cart");
  });

  function handleAct(b) {
    var act = b.getAttribute("data-act"), d = function (k) { return b.getAttribute("data-" + k); };
    var o, el;
    switch (act) {
      case "open-resto": go("resto", d("r")); break;
      case "cat": app.cat = d("c"); rerender(); break;
      case "to-profile": tab("profile"); break;
      case "to-home": tab("home"); break;
      case "open-cart": go("cart"); break;
      case "add": addItem(d("r"), d("m")); break;
      case "sub": subItem(d("m")); break;
      case "voucher":
        el = document.getElementById("vcode");
        state.voucher = el.value.trim().toUpperCase(); save(); rerender();
        if (state.voucher && !VOUCHERS[state.voucher]) toast("Kode voucher tidak dikenal.");
        break;
      case "order": placeOrder(); break;
      case "open-track": go("track", d("o")); break;
      case "cancel":
        o = findOrder(app.view.param);
        if (o && progress(o).idx === 0) {
          modal("Batalkan pesanan?", "Pesanan ini akan dibatalkan.", [
            { t: "Tidak" },
            { t: "Ya, batalkan", cls: "danger", fn: function () {
              o.cancelled = true; if (o.pay === "pay") state.user.saldo += o.total;
              save(); rerender(); toast("Pesanan dibatalkan.");
            } }
          ]);
        }
        break;
      case "rate": o = findOrder(app.view.param); if (o) { o.rating = +d("n"); save(); refreshTrackParts(o, false); } break;
      case "reorder":
        o = findOrder(app.view.param);
        if (o) {
          state.cart = { restoId: o.restoId, items: {}, note: "", pay: o.pay };
          o.items.forEach(function (i) { state.cart.items[i.id] = i.qty; });
          save(); go("cart");
        }
        break;
      case "send":
        el = document.getElementById("chatin");
        sendChat(el ? el.value : "");
        break;
      case "quick": sendChat(d("t")); break;
      case "save-profile":
        state.user.name = document.getElementById("pname").value.trim() || "Kak";
        state.user.address = document.getElementById("paddr").value.trim();
        state.user.speed = parseFloat(document.getElementById("pspeed").value) || 1;
        save(); toast(state.user.address ? "Profil tersimpan." : "Profil tersimpan. Alamat masih kosong.");
        break;
      case "topup": state.user.saldo += +d("n"); save(); rerender(); toast("Saldo halu bertambah."); break;
      case "install":
        if (installEvent) { installEvent.prompt(); installEvent = null; }
        break;
      case "reset":
        modal("Hapus semua data?", "Pesanan, keranjang, dan saldo akan kembali ke awal.", [
          { t: "Batal" },
          { t: "Hapus", cls: "danger", fn: function () { state = defaults(); save(); tab("home"); toast("Data direset."); } }
        ]);
        break;
    }
  }
  function sendChat(text) {
    text = String(text || "").trim();
    var o = findOrder(app.view.param);
    if (!text || !o) return;
    o.chat.push({ from: "me", text: text }); save();
    refreshTrackParts(o, true);
    setTimeout(function () { driverSay(o, pick(DATA.replies)); }, 1500);
  }
  viewEl.addEventListener("click", function (e) {
    var b = e.target.closest("[data-act]"); if (b) handleAct(b);
  });
  viewEl.addEventListener("keydown", function (e) {
    if (e.key === "Enter") {
      if (e.target.id === "chatin") { sendChat(e.target.value); return; }
      if (e.target.id === "vcode") { handleAct(document.querySelector('[data-act="voucher"]')); return; }
      var b = e.target.closest && e.target.closest(".card[data-act]"); if (b) handleAct(b);
    }
  });
  viewEl.addEventListener("input", function (e) {
    if (e.target.id === "q") { app.q = e.target.value; document.getElementById("list").innerHTML = restoListHtml(); }
    if (e.target.id === "note") { state.cart.note = e.target.value; save(); }
  });
  viewEl.addEventListener("change", function (e) {
    if (e.target.name === "pay") { state.cart.pay = e.target.value; save(); rerender(); }
  });
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); installEvent = e; });

  /* ---------- tick: majukan status pesanan ---------- */
  setInterval(function () {
    var changedList = false;
    state.orders.forEach(function (o) {
      if (o.cancelled || o.completed) return;
      var p = progress(o);
      var idx = p.done ? STAGES.length : p.idx;
      if (idx !== o.lastIdx) {
        o.lastIdx = idx; changedList = true;
        if (p.done) { toast("Pesananmu sampai (simulasi)!"); } else { toast(STAGES[idx].t); }
      }
      if (idx >= 2 && !o.greeted) { o.greeted = true; o.chat.push({ from: "driver", text: "Halo kak, aku " + o.driver.name.split(" ")[0] + ". Aku lagi menuju restoran ya." }); changedList = true; }
      if (p.done && !o.doneMsg) { o.doneMsg = true; o.completed = true; o.chat.push({ from: "driver", text: "Pesanan sudah sampai kak. Selamat menikmati!" }); }
      save();
    });
    if (app.view.name === "track") {
      var o = findOrder(app.view.param);
      if (o) refreshTrackParts(o, changedList);
    } else if (app.view.name === "orders") {
      document.getElementById("olist").innerHTML = ordersListHtml();
    }
  }, 1000);

  /* ---------- mulai ---------- */
  render();
  if ("serviceWorker" in navigator && /^https?:$/.test(location.protocol)) {
    navigator.serviceWorker.register("sw.js").catch(function () { /* tidak kritis */ });
  }
})();
