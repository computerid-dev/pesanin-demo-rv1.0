// Simulated Lovable Cloud / Supabase Database, Auth & Realtime Engine
(function(global) {
  const STORAGE_KEY = 'pesanin_cloud_v1';
  const CHECKIN_REWARDS = [50, 75, 100, 125, 150, 200, 500];
  const listeners = new Set();

  function loadStore() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return createInitialStore();
  }

  function createInitialStore() {
    return {
      users: {},
      profiles: {},
      user_roles: {},
      sessionUserId: null,
      addresses: [],
      orders: [],
      reviews: [
        {
          id: 'rev-seed-1',
          order_id: 'seed-1',
          user_id: 'seed-user',
          user_name: 'Nadia R.',
          outlet_id: 1,
          rating_toko: 5,
          rating_driver: 5,
          komentar: 'Paketnya masih hangat, kemasan rapi banget!',
          foto_data_url: null,
          suka_menu: { '1-hemat': 1, '1-m1': 1 },
          created_at: new Date(Date.now() - 86400000).toISOString()
        }
      ],
      complaints: [],
      notifications: [
        {
          id: 'notif-welcome',
          user_id: null,
          title: 'Selamat Datang di PESANIN!',
          body: 'Gunakan kode DISKON50 untuk potongan 50% pesanan pertamamu.',
          type: 'promo',
          is_read: false,
          created_at: new Date().toISOString()
        }
      ],
      favorites: [],
      stock_overrides: {},
      voucher_settings: {},
      searchHistory: ['Mie Gacoan', 'Kopi Kenangan', 'Burger King'],
      driverOnline: true,
      driverEarnings: 0,
      simSpeed: 1,
      chats: {}
    };
  }

  let db = loadStore();

  function saveStore() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch (e) {}
    listeners.forEach(fn => { try { fn(db); } catch (err) {} });
  }

  function subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  }

  function uid(prefix) {
    return (prefix || 'id') + '_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  }

  function pushNotification(userId, title, body, type) {
    const n = {
      id: uid('notif'),
      user_id: userId,
      title,
      body,
      type: type || 'info',
      is_read: false,
      created_at: new Date().toISOString()
    };
    db.notifications.unshift(n);
    if (db.notifications.length > 60) db.notifications.length = 60;
    try {
      if (typeof Notification !== 'undefined' && Notification.permission === 'granted') {
        new Notification(title, { body });
      }
    } catch (e) {}
    saveStore();
  }

  // AUTH & ROLES
  function getCurrentUser() {
    if (!db.sessionUserId) return null;
    const u = db.users[db.sessionUserId];
    const p = db.profiles[db.sessionUserId];
    const roles = db.user_roles[db.sessionUserId] || ['pembeli'];
    if (!u || !p) return null;
    return { ...u, profile: p, roles };
  }

  function hasRole(userId, role) {
    const roles = db.user_roles[userId] || [];
    return roles.includes(role);
  }

  function signUp(email, password, name) {
    const cleanEmail = (email || '').trim().toLowerCase();
    if (!cleanEmail || !cleanEmail.includes('@')) throw new Error('Format email tidak valid.');
    if (!password || password.length < 6) throw new Error('Password minimal 6 karakter.');
    const existing = Object.values(db.users).find(u => u.email === cleanEmail);
    if (existing) throw new Error('Email sudah terdaftar. Silakan masuk.');

    const id = uid('usr');
    const displayName = (name || cleanEmail.split('@')[0]).trim();
    db.users[id] = { id, email: cleanEmail, password, name: displayName };
    db.profiles[id] = {
      id,
      name: displayName,
      email: cleanEmail,
      saldo: 500000,
      koin: 200,
      plus_sampai: null,
      kode_ajak: 'PSN' + Math.random().toString(36).slice(2, 6).toUpperCase(),
      kode_dipakai: null,
      checkin_streak: 0,
      last_checkin: null,
      created_at: new Date().toISOString()
    };
    db.user_roles[id] = ['pembeli'];
    db.addresses.push({
      id: uid('addr'),
      user_id: id,
      label: 'Rumah',
      detail: 'Jl. Kartini No. 18, Kejaksan, Kota Cirebon',
      lat: -6.7145,
      lng: 108.5525,
      is_default: true
    });
    db.sessionUserId = id;
    pushNotification(id, 'Akun PESANIN Aktif!', 'Kamu dapat saldo simulasi Rp500.000 dan 200 koin.', 'koin');
    saveStore();
    return getCurrentUser();
  }

  function signIn(email, password) {
    const cleanEmail = (email || '').trim().toLowerCase();
    const user = Object.values(db.users).find(u => u.email === cleanEmail);
    if (!user || user.password !== password) {
      throw new Error('Email atau password salah.');
    }
    db.sessionUserId = user.id;
    saveStore();
    return getCurrentUser();
  }

  function demoLogin(role) {
    const map = {
      pembeli: { email: 'pembeli@pesanin.demo', name: 'Bima Pembeli' },
      toko: { email: 'toko@pesanin.demo', name: 'Mitra Toko PESANIN' },
      driver: { email: 'driver@pesanin.demo', name: 'Bagus Driver' },
      admin: { email: 'admin@pesanin.demo', name: 'Admin PESANIN' }
    };
    const cfg = map[role] || map.pembeli;
    let user = Object.values(db.users).find(u => u.email === cfg.email);
    if (!user) {
      signUp(cfg.email, 'demo123456', cfg.name);
      user = Object.values(db.users).find(u => u.email === cfg.email);
    }
    if (!db.user_roles[user.id].includes(role)) {
      db.user_roles[user.id].push(role);
    }
    db.sessionUserId = user.id;
    saveStore();
    return getCurrentUser();
  }

  function signOut() {
    db.sessionUserId = null;
    saveStore();
  }

  // ADDRESSES
  function getAddresses(userId) {
    return db.addresses.filter(a => a.user_id === userId);
  }

  function getDefaultAddress(userId) {
    const list = getAddresses(userId);
    return list.find(a => a.is_default) || list[0] || {
      id: 'default-crb',
      label: 'Cirebon Pusat',
      detail: 'Alun-Alun Kejaksan, Kota Cirebon',
      lat: -6.7145,
      lng: 108.5525,
      is_default: true
    };
  }

  function saveAddress(userId, addr) {
    if (addr.is_default) {
      db.addresses.forEach(a => { if (a.user_id === userId) a.is_default = false; });
    }
    if (addr.id && db.addresses.some(a => a.id === addr.id)) {
      db.addresses = db.addresses.map(a => a.id === addr.id ? { ...a, ...addr } : a);
    } else {
      db.addresses.push({ ...addr, id: uid('addr'), user_id: userId });
    }
    saveStore();
  }

  function setDefaultAddress(userId, addrId) {
    db.addresses.forEach(a => {
      if (a.user_id === userId) a.is_default = (a.id === addrId);
    });
    saveStore();
  }

  // ATOMIC TRANSACTIONS: TOPUP, CHECKIN, PLUS, REFERRAL
  function topUpSaldo(userId, amount) {
    const p = db.profiles[userId];
    if (!p || amount <= 0) throw new Error('Nominal top up tidak valid.');
    p.saldo += amount;
    pushNotification(userId, 'Top Up Berhasil', `Saldo simulasi bertambah Rp${amount.toLocaleString('id-ID')}.`, 'info');
    saveStore();
  }

  function claimCheckin(userId) {
    const p = db.profiles[userId];
    if (!p) throw new Error('Harap login terlebih dahulu.');
    const today = new Date().toISOString().slice(0, 10);
    if (p.last_checkin === today) throw new Error('Kamu sudah check-in hari ini!');
    const nextStreak = (p.checkin_streak % 7) + 1;
    const reward = CHECKIN_REWARDS[nextStreak - 1];
    p.checkin_streak = nextStreak;
    p.last_checkin = today;
    p.koin += reward;
    if (global.PesaninSound) global.PesaninSound.play('coin');
    pushNotification(userId, `Check-in Hari ke-${nextStreak}!`, `+${reward} koin masuk ke akunmu.`, 'koin');
    saveStore();
    return { streak: nextStreak, reward };
  }

  function hasActivePlus(profile) {
    if (!profile || !profile.plus_sampai) return false;
    return new Date(profile.plus_sampai).getTime() > Date.now();
  }

  function subscribePlus(userId) {
    const p = db.profiles[userId];
    if (!p) throw new Error('Harap login.');
    if (p.saldo < 29000) throw new Error('Saldo kurang! Butuh Rp29.000 untuk PESANIN Plus.');
    p.saldo -= 29000;
    const base = hasActivePlus(p) ? new Date(p.plus_sampai).getTime() : Date.now();
    p.plus_sampai = new Date(base + 30 * 86400000).toISOString();
    pushNotification(userId, 'PESANIN Plus Aktif!', 'Gratis ongkir min. Rp40.000 & ekstra 5% koin aktif 30 hari.', 'promo');
    saveStore();
    return p.plus_sampai;
  }

  function redeemReferral(userId, code) {
    const p = db.profiles[userId];
    const clean = (code || '').trim().toUpperCase();
    if (!p) throw new Error('Harap login.');
    if (p.kode_dipakai) throw new Error('Kamu sudah pernah memakai kode ajak.');
    if (!clean || clean.length < 4) throw new Error('Kode ajak tidak valid.');
    if (clean === p.kode_ajak) throw new Error('Tidak bisa memakai kode ajak milik sendiri.');
    p.kode_dipakai = clean;
    p.koin += 100;
    pushNotification(userId, 'Kode Ajak Berhasil!', 'Kamu mendapat bonus +100 koin.', 'koin');
    saveStore();
  }

  // ATOMIC ORDER PLACEMENT & TIMESTAMP STATUS
  function placeOrder(userId, payload) {
    const p = db.profiles[userId];
    if (!p) throw new Error('Harap login terlebih dahulu.');
    if (payload.koin_dipakai > p.koin) throw new Error('Koin tidak mencukupi.');
    if (payload.metode === 'saldo' && p.saldo < payload.total) {
      throw new Error('Saldo PESANIN tidak mencukupi. Silakan Top Up atau pilih metode lain.');
    }

    // Deduct atomically
    if (payload.metode === 'saldo') p.saldo -= payload.total;
    p.koin -= payload.koin_dipakai;

    const driver = payload.ambil_sendiri
      ? null
      : global.PesaninDrivers.generateDriver(payload.outlet.city, payload.outlet.id + db.orders.length);

    const order = {
      id: uid('ord'),
      user_id: userId,
      outlet_id: payload.outlet.id,
      outlet_name: payload.outlet.name,
      outlet_city: payload.outlet.city,
      outlet_lat: payload.outlet.lat,
      outlet_lng: payload.outlet.lng,
      brandColor: payload.outlet.brandColor,
      brandName: payload.outlet.brandName,
      items: payload.items,
      subtotal: payload.subtotal,
      ongkir: payload.ongkir,
      diskon: payload.diskon,
      koin_dipakai: payload.koin_dipakai,
      tip: 0,
      total: payload.total,
      metode: payload.metode,
      voucher: payload.voucher || null,
      status: 'diterima',
      waktu_mulai: Date.now(),
      elapsed_virtual_sec: 0,
      last_tick_ms: Date.now(),
      jadwal: payload.jadwal || null,
      ambil_sendiri: !!payload.ambil_sendiri,
      alamat: payload.alamat || null,
      driver,
      cook_minutes: payload.outlet.cookMinutes,
      distance_km: payload.distance_km || 2.0,
      refunded: false,
      koin_awarded: false,
      created_at: new Date().toISOString()
    };

    db.orders.unshift(order);
    db.chats[order.id] = [];
    pushNotification(userId, 'Pesanan Diterima', `${order.outlet_name} sedang memproses pesananmu.`, 'order');
    saveStore();
    return order;
  }

  // Advance virtual clock for speed simulation (x1, x5, x10, x30)
  function advanceActiveOrders(speedMultiplier) {
    const now = Date.now();
    let changed = false;
    db.orders.forEach(o => {
      if (o.status === 'dibatalkan' || o.status === 'tiba' || o.status === 'siap_diambil') return;
      const dtSec = ((now - (o.last_tick_ms || o.waktu_mulai)) / 1000) * (speedMultiplier || 1);
      o.last_tick_ms = now;
      o.elapsed_virtual_sec = (o.elapsed_virtual_sec || 0) + Math.max(0, dtSec);

      const prevStatus = o.status;
      // Timeline in virtual seconds (scaled for responsive simulation: ~45s total at x1, ~1.5s at x30)
      const cookEnd = 12;
      const toShopEnd = 22;
      const deliverEnd = 36;
      const t = o.elapsed_virtual_sec;

      if (o.ambil_sendiri) {
        if (t < 6) o.status = 'diterima';
        else if (t < 18) o.status = 'dimasak';
        else o.status = 'siap_diambil';
      } else {
        if (t < 4) o.status = 'diterima';
        else if (t < cookEnd) o.status = 'dimasak';
        else if (t < toShopEnd) o.status = 'driver_ke_toko';
        else if (t < deliverEnd) o.status = 'mengantar';
        else o.status = 'tiba';
      }

      if (o.status !== prevStatus) {
        changed = true;
        if (global.PesaninSound) {
          if (o.status === 'driver_ke_toko') global.PesaninSound.play('driver_to_shop');
          else if (o.status === 'mengantar') global.PesaninSound.play('driver_picked_up');
          else if (o.status === 'tiba' || o.status === 'siap_diambil') global.PesaninSound.play('driver_arrived');
        }
        if (o.driver && (o.status === 'driver_ke_toko' || o.status === 'mengantar' || o.status === 'tiba')) {
          const msg = global.PesaninDrivers.getStageMessage(o.driver, o.status);
          if (msg) {
            db.chats[o.id] = db.chats[o.id] || [];
            db.chats[o.id].push({ from: 'driver', text: msg, at: new Date().toISOString() });
          }
        }
        if (o.status === 'tiba' || o.status === 'siap_diambil') {
          awardOrderCoins(o);
          pushNotification(
            o.user_id,
            o.ambil_sendiri ? 'Pesanan Siap Diambil!' : 'Pesanan Telah Tiba!',
            `${o.outlet_name} selesai. Jangan lupa beri ulasan ya!`,
            'order'
          );
        }
      }
    });
    if (changed) saveStore();
    return changed;
  }

  function awardOrderCoins(order) {
    if (order.koin_awarded) return;
    const p = db.profiles[order.user_id];
    if (!p) return;
    order.koin_awarded = true;
    let earned = Math.floor(order.total / 1000);
    if (hasActivePlus(p)) earned = Math.ceil(earned * 1.05);
    p.koin += earned;
    if (earned > 0) {
      pushNotification(order.user_id, `+${earned} Koin Didapat!`, `Reward pesanan dari ${order.outlet_name}.`, 'koin');
    }
  }

  function cancelAndRefundOrder(orderId) {
    const o = db.orders.find(x => x.id === orderId);
    if (!o) throw new Error('Pesanan tidak ditemukan.');
    if (o.refunded) throw new Error('Pesanan ini sudah direfund sebelumnya.');
    if (o.status === 'mengantar' || o.status === 'tiba' || o.status === 'siap_diambil') {
      throw new Error('Tidak dapat membatalkan karena driver sudah berangkat atau pesanan tiba.');
    }
    o.refunded = true;
    o.status = 'dibatalkan';
    const p = db.profiles[o.user_id];
    if (p) {
      p.saldo += o.total;
      p.koin += o.koin_dipakai;
    }
    if (global.PesaninSound) global.PesaninSound.play('cancel');
    pushNotification(o.user_id, 'Pesanan Dibatalkan & Refund', `Rp${o.total.toLocaleString('id-ID')} dan ${o.koin_dipakai} koin dikembalikan.`, 'info');
    saveStore();
    return o;
  }

  function submitReview(orderId, userId, data) {
    const o = db.orders.find(x => x.id === orderId);
    if (!o) throw new Error('Pesanan tidak ditemukan.');
    if (db.reviews.some(r => r.order_id === orderId)) throw new Error('Ulasan sudah dikirim.');
    const p = db.profiles[userId];
    const rev = {
      id: uid('rev'),
      order_id: orderId,
      user_id: userId,
      user_name: p?.name || 'Pengguna',
      outlet_id: o.outlet_id,
      rating_toko: data.rating_toko,
      rating_driver: data.rating_driver,
      komentar: data.komentar,
      foto_data_url: data.foto_data_url || null,
      suka_menu: data.suka_menu || {},
      created_at: new Date().toISOString()
    };
    if (data.tip > 0 && p) {
      if (p.saldo < data.tip) throw new Error('Saldo tidak cukup untuk memberi tip.');
      p.saldo -= data.tip;
      o.tip = data.tip;
    }
    db.reviews.unshift(rev);
    saveStore();
    return rev;
  }

  function submitComplaint(orderId, userId, kategori, deskripsi) {
    const o = db.orders.find(x => x.id === orderId);
    if (!o) throw new Error('Pesanan tidak ditemukan.');
    if (db.complaints.some(c => c.order_id === orderId)) throw new Error('Komplain untuk pesanan ini sudah diproses.');
    const pct = kategori === 'Salah Pesanan' ? 0.5 : 0.35;
    const refundAmount = Math.round((o.subtotal * pct) / 500) * 500;
    const comp = {
      id: uid('cmp'),
      order_id: orderId,
      user_id: userId,
      outlet_name: o.outlet_name,
      kategori,
      deskripsi,
      refund_amount: refundAmount,
      status: 'Refund Otomatis Disetujui',
      created_at: new Date().toISOString()
    };
    db.complaints.unshift(comp);
    const p = db.profiles[userId];
    if (p) p.saldo += refundAmount;
    pushNotification(userId, 'Komplain Diproses', `Refund otomatis Rp${refundAmount.toLocaleString('id-ID')} masuk ke saldo.`, 'info');
    saveStore();
    return comp;
  }

  function toggleFavorite(userId, outletId) {
    const idx = db.favorites.findIndex(f => f.user_id === userId && f.outlet_id === outletId);
    if (idx >= 0) db.favorites.splice(idx, 1);
    else db.favorites.push({ user_id: userId, outlet_id: outletId });
    saveStore();
  }

  function isFavorite(userId, outletId) {
    return db.favorites.some(f => f.user_id === userId && f.outlet_id === outletId);
  }

  function getMenuLikes(outletId, menuId, baseLikes) {
    let delta = 0;
    db.reviews.forEach(r => {
      if (r.outlet_id === outletId && r.suka_menu && r.suka_menu[menuId]) {
        delta += r.suka_menu[menuId];
      }
    });
    return (baseLikes || 0) + delta;
  }

  function toggleStock(outletId, itemId) {
    const key = `${outletId}:${itemId}`;
    const curr = db.stock_overrides[key] !== false;
    db.stock_overrides[key] = !curr;
    saveStore();
  }

  function isMenuAvailable(outletId, itemId) {
    return db.stock_overrides[`${outletId}:${itemId}`] !== false;
  }

  function toggleVoucherActive(code) {
    const curr = db.voucher_settings[code] !== false;
    db.voucher_settings[code] = !curr;
    saveStore();
  }

  function resetSimulation() {
    db = createInitialStore();
    saveStore();
  }

  global.PesaninDB = {
    getState: () => db,
    saveStore,
    subscribe,
    getCurrentUser,
    hasRole,
    signUp,
    signIn,
    demoLogin,
    signOut,
    getAddresses,
    getDefaultAddress,
    saveAddress,
    setDefaultAddress,
    topUpSaldo,
    claimCheckin,
    hasActivePlus,
    subscribePlus,
    redeemReferral,
    placeOrder,
    advanceActiveOrders,
    cancelAndRefundOrder,
    submitReview,
    submitComplaint,
    toggleFavorite,
    isFavorite,
    getMenuLikes,
    toggleStock,
    isMenuAvailable,
    toggleVoucherActive,
    pushNotification,
    resetSimulation,
    CHECKIN_REWARDS
  };
})(window);
