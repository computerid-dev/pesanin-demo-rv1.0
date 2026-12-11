// Auth Page, Store Dashboard, Driver Mode, Admin Dashboard & Automated Demo Mode
(function(global) {
  const fmtRp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');

  function renderAuthPage(authMode) {
    const isReg = authMode === 'register';
    return `
      <div class="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-orange-50 via-white to-amber-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950">
        <div class="w-full max-w-sm p-6 rounded-3xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xl space-y-5">
          <div class="text-center">
            <div class="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-[#FF5A1F] text-white font-black text-xl shadow-md">P</div>
            <h1 class="text-xl font-black tracking-tight mt-2 text-[#FF5A1F]">PESANIN</h1>
            <p class="text-xs text-slate-500 mt-0.5">Simulasi Pesan Makanan Cepat & Seru</p>
          </div>

          <div class="flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">
            <button data-action="set-auth-mode" data-mode="login" class="flex-1 py-2 rounded-lg ${!isReg ? 'bg-white dark:bg-slate-700 shadow-sm text-[#FF5A1F]' : 'text-slate-500'}">Masuk</button>
            <button data-action="set-auth-mode" data-mode="register" class="flex-1 py-2 rounded-lg ${isReg ? 'bg-white dark:bg-slate-700 shadow-sm text-[#FF5A1F]' : 'text-slate-500'}">Daftar</button>
          </div>

          <form data-action="submit-auth" class="space-y-3">
            ${isReg ? `
              <div>
                <label class="text-[11px] font-bold text-slate-600 dark:text-slate-300">Nama Lengkap</label>
                <input name="name" type="text" required placeholder="Mis. Rina Kartika" class="mt-1 w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-[#FF5A1F]" />
              </div>
            ` : ''}
            <div>
              <label class="text-[11px] font-bold text-slate-600 dark:text-slate-300">Email</label>
              <input name="email" type="email" required placeholder="nama@email.com" class="mt-1 w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-[#FF5A1F]" />
            </div>
            <div>
              <label class="text-[11px] font-bold text-slate-600 dark:text-slate-300">Password</label>
              <input name="password" type="password" required minlength="6" placeholder="Minimal 6 karakter" class="mt-1 w-full px-3.5 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 outline-none focus:ring-2 focus:ring-[#FF5A1F]" />
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#FF5A1F] text-white text-xs font-extrabold hover:bg-orange-600 transition shadow">
              ${isReg ? 'Daftar & Dapat Rp500.000 + 200 Koin' : 'Masuk Sekarang'}
            </button>
          </form>

          <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div class="text-[11px] font-bold text-center text-slate-400">Atau Masuk Instan Tanpa Daftar:</div>
            <div class="grid grid-cols-2 gap-2">
              <button data-action="demo-login" data-role="pembeli" class="py-2 px-2 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#FF5A1F] text-[11px] font-extrabold border border-orange-200 dark:border-orange-900">🛒 Coba Pembeli</button>
              <button data-action="demo-login" data-role="toko" class="py-2 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">🏪 Coba Toko</button>
              <button data-action="demo-login" data-role="driver" class="py-2 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">🛵 Coba Driver</button>
              <button data-action="demo-login" data-role="admin" class="py-2 px-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">🛡️ Coba Admin</button>
            </div>
          </div>

          <p class="text-[10px] text-center text-slate-400">Aplikasi simulasi, tidak ada transaksi sungguhan. Nama merek hanya untuk simulasi.</p>
        </div>
      </div>
    `;
  }

  function renderStoreDashboard(app) {
    const { outlets, state } = app;
    const db = global.PesaninDB.getState();
    const outletId = state.storeOutletId || 1;
    const outlet = outlets.find(o => o.id === outletId) || outlets[0];
    const menus = global.PesaninGen.getOutletMenu(outlet);
    const outletOrders = db.orders.filter(o => o.outlet_id === outlet.id);
    const incoming = outletOrders.filter(o => o.status === 'diterima' || o.status === 'dimasak');
    const omzet = outletOrders.filter(o => o.status !== 'dibatalkan').reduce((s, o) => s + o.subtotal, 0);

    // Top selling menu
    const counts = {};
    outletOrders.forEach(o => {
      if (o.status === 'dibatalkan') return;
      o.items.forEach(i => { counts[i.name] = (counts[i.name] || 0) + i.qty; });
    });
    const topMenu = Object.entries(counts).sort((a, b) => b[1] - a[1])[0];

    return `
      <div class="p-4 space-y-4 pb-8">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-[10px] font-bold uppercase text-[#FF5A1F]">Mode Mitra</div>
            <h1 class="text-lg font-extrabold">Dashboard Toko</h1>
          </div>
          <button data-action="demo-login" data-role="pembeli" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">Ke Pembeli</button>
        </div>

        <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
          <label class="text-xs font-bold">Pilih Cabang Outlet (1-1000):</label>
          <input id="store-outlet-search" type="text" value="${(state.storeOutletSearch || '').replace(/"/g, '&quot;')}" placeholder="Cari nomor (#450), merek, atau kota..." class="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 outline-none focus:ring-2 focus:ring-[#FF5A1F]" />
          <select id="store-outlet-select" class="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 outline-none">
            ${(() => {
              const sq = (state.storeOutletSearch || '').trim().toLowerCase();
              const list = sq ? outlets.filter(o => o.name.toLowerCase().includes(sq) || String(o.id) === sq.replace('#','')) : outlets;
              return list.length ? list.map(o => `<option value="${o.id}" ${o.id === outlet.id ? 'selected' : ''}>#${o.id} ${o.name}</option>`).join('') : `<option value="${outlet.id}">Tidak ditemukan (#${outlet.id} ${outlet.name})</option>`;
            })()}
          </select>
        </div>

        <div class="grid grid-cols-2 gap-2.5">
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div class="text-[11px] text-slate-500">Total Omzet</div>
            <div class="text-base font-extrabold text-[#FF5A1F]">${fmtRp(omzet)}</div>
          </div>
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div class="text-[11px] text-slate-500">Menu Terlaris</div>
            <div class="text-xs font-extrabold truncate mt-1">${topMenu ? `${topMenu[0]} (${topMenu[1]}x)` : 'Belum ada data'}</div>
          </div>
        </div>

        <!-- Pesanan Masuk -->
        <div class="space-y-2">
          <h2 class="text-sm font-extrabold">Pesanan Masuk (${incoming.length})</h2>
          ${incoming.length === 0 ? `
            <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center">Belum ada pesanan masuk untuk cabang ini.</div>
          ` : incoming.map(o => `
            <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
              <div class="flex justify-between text-xs font-bold">
                <span>Order #${o.id.slice(-6).toUpperCase()}</span>
                <span class="text-[#FF5A1F]">${fmtRp(o.subtotal)}</span>
              </div>
              <div class="text-[11px] text-slate-500">${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</div>
              <div class="flex gap-2">
                <button data-action="store-ready" data-id="${o.id}" class="flex-1 py-1.5 rounded-xl bg-emerald-500 text-white text-xs font-bold">Siap Diantar</button>
                <button data-action="store-reject" data-id="${o.id}" class="flex-1 py-1.5 rounded-xl bg-red-50 text-red-600 text-xs font-bold">Tolak & Refund</button>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Riwayat Pesanan Cabang -->
        <div class="space-y-2">
          <h2 class="text-sm font-extrabold">Riwayat Pesanan Cabang (${outletOrders.filter(o => !['diterima','dimasak'].includes(o.status)).length})</h2>
          ${(() => {
            const history = outletOrders.filter(o => !['diterima','dimasak'].includes(o.status)).slice(0, 10);
            if (!history.length) return `<div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center">Belum ada riwayat pesanan selesai/ditolak.</div>`;
            return history.map(o => `
              <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between text-xs">
                <div class="min-w-0 pr-2">
                  <div class="font-bold">#${o.id.slice(-6).toUpperCase()} • ${fmtRp(o.subtotal)}</div>
                  <div class="text-[11px] text-slate-500 truncate">${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</div>
                </div>
                <span class="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-bold ${o.status === 'dibatalkan' ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'}">${o.status.replace(/_/g, ' ').toUpperCase()}</span>
              </div>
            `).join('');
          })()}
        </div>

        <!-- Stok Menu -->
        <div class="space-y-2">
          <h2 class="text-sm font-extrabold">Kelola Stok Menu</h2>
          <div class="space-y-2">
            ${menus.map(m => {
              const avail = global.PesaninDB.isMenuAvailable(outlet.id, m.id);
              return `
                <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between gap-2">
                  <div class="min-w-0">
                    <div class="text-xs font-bold truncate">${m.name}</div>
                    <div class="text-[11px] text-slate-500">${fmtRp(m.price)}</div>
                  </div>
                  <button data-action="toggle-stock" data-outlet="${outlet.id}" data-menu="${m.id}"
                    class="px-3 py-1 rounded-xl text-xs font-bold ${avail ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}">
                    ${avail ? 'Tersedia' : 'Habis'}
                  </button>
                </div>
              `;
            }).join('')}
          </div>
        </div>
      </div>
    `;
  }

  function renderDriverDashboard() {
    const db = global.PesaninDB.getState();
    const activeJobs = db.orders.filter(o => !o.ambil_sendiri && ['driver_ke_toko', 'mengantar', 'dimasak', 'diterima'].includes(o.status));
    return `
      <div class="p-4 space-y-4 pb-8">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-[10px] font-bold uppercase text-sky-500">Mode Mitra Driver</div>
            <h1 class="text-lg font-extrabold">Tugas Pengantaran</h1>
          </div>
          <button data-action="demo-login" data-role="pembeli" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">Ke Pembeli</button>
        </div>

        <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between">
          <div>
            <div class="text-xs font-bold">Status Driver</div>
            <div class="text-[11px] text-slate-500">${db.driverOnline ? 'Online — Siap menerima order' : 'Offline — Istirahat'}</div>
          </div>
          <button data-action="toggle-driver-online" class="px-4 py-2 rounded-xl text-xs font-extrabold ${db.driverOnline ? 'bg-emerald-500 text-white' : 'bg-slate-200 text-slate-600'}">
            ${db.driverOnline ? 'ONLINE' : 'OFFLINE'}
          </button>
        </div>

        <div class="p-4 rounded-2xl bg-gradient-to-r from-sky-500 to-blue-600 text-white">
          <div class="text-[11px] opacity-90">Total Pendapatan Driver (80% Ongkir + Tip)</div>
          <div class="text-xl font-black mt-0.5">${fmtRp(db.driverEarnings || 0)}</div>
        </div>

        <div class="space-y-2.5">
          <h2 class="text-sm font-extrabold">Order Aktif (${activeJobs.length})</h2>
          ${!db.driverOnline ? `
            <div class="p-6 text-center rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-500">Aktifkan status ONLINE untuk melihat tugas pengantaran.</div>
          ` : activeJobs.length === 0 ? `
            <div class="p-6 text-center rounded-2xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-500">Belum ada tugas aktif saat ini.</div>
          ` : activeJobs.map(o => {
            const earn = Math.round((o.ongkir || 0) * 0.8) + (o.tip || 0);
            return `
              <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
                <div class="flex justify-between text-xs font-extrabold">
                  <span>${o.outlet_name}</span>
                  <span class="text-emerald-600">+${fmtRp(earn)}</span>
                </div>
                <div class="text-[11px] text-slate-500">Tujuan: ${o.alamat?.detail || o.outlet_city} (${o.distance_km} km)</div>
                <div class="text-[11px] font-semibold text-[#FF5A1F]">Status: ${o.status.replace(/_/g, ' ').toUpperCase()}</div>
                <button data-action="driver-complete" data-id="${o.id}" class="w-full py-2 rounded-xl bg-[#FF5A1F] text-white text-xs font-extrabold">Selesaikan Pengantaran</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderAdminDashboard() {
    const db = global.PesaninDB.getState();
    const totalUsers = Object.keys(db.profiles).length;
    const totalOrders = db.orders.length;
    const gmv = db.orders.filter(o => o.status !== 'dibatalkan').reduce((s, o) => s + o.total, 0);

    return `
      <div class="p-4 space-y-4 pb-8">
        <div class="flex items-center justify-between">
          <div>
            <div class="text-[10px] font-bold uppercase text-purple-500">Superadmin</div>
            <h1 class="text-lg font-extrabold">Dashboard Admin</h1>
          </div>
          <button data-action="demo-login" data-role="pembeli" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">Ke Pembeli</button>
        </div>

        <div class="grid grid-cols-3 gap-2">
          <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center">
            <div class="text-[10px] text-slate-500">Akun</div>
            <div class="text-base font-extrabold">${totalUsers}</div>
          </div>
          <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center">
            <div class="text-[10px] text-slate-500">Pesanan</div>
            <div class="text-base font-extrabold">${totalOrders}</div>
          </div>
          <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-center">
            <div class="text-[10px] text-slate-500">Transaksi</div>
            <div class="text-xs font-extrabold text-[#FF5A1F] mt-1">${fmtRp(gmv)}</div>
          </div>
        </div>

        <!-- Broadcast Promo -->
        <form data-action="admin-broadcast" class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
          <div class="text-xs font-extrabold">Kirim Promo ke Notifikasi</div>
          <input name="title" type="text" required placeholder="Judul promo (mis. Flash Diskon Sore!)" class="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 outline-none" />
          <input name="body" type="text" required placeholder="Isi pesan promo..." class="w-full px-3 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 outline-none" />
          <button type="submit" class="w-full py-2 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold">Kirim Notifikasi Promo</button>
        </form>

        <!-- Kelola Voucher -->
        <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
          <div class="text-xs font-extrabold">Aktif / Nonaktifkan Voucher</div>
          ${global.PesaninVouchers.VOUCHERS.map(v => {
            const active = db.voucher_settings[v.code] !== false;
            return `
              <div class="flex items-center justify-between py-1 border-b border-slate-100 dark:border-slate-700 last:border-none text-xs">
                <span class="font-bold">${v.code}</span>
                <button data-action="toggle-voucher" data-code="${v.code}" class="px-2.5 py-1 rounded-lg font-bold text-[11px] ${active ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}">
                  ${active ? 'Aktif' : 'Nonaktif'}
                </button>
              </div>
            `;
          }).join('')}
        </div>

        <!-- Daftar Laporan Masalah -->
        <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
          <div class="text-xs font-extrabold">Laporan Masalah (${db.complaints.length})</div>
          ${db.complaints.length === 0 ? `<div class="text-xs text-slate-400">Belum ada komplain.</div>` : db.complaints.map(c => `
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-900 text-xs">
              <div class="font-bold">${c.outlet_name} — ${c.kategori}</div>
              <div class="text-slate-500">${c.deskripsi}</div>
              <div class="text-emerald-600 font-bold mt-0.5">Refund: ${fmtRp(c.refund_amount)}</div>
            </div>
          `).join('')}
        </div>

        <button data-action="reset-simulation" class="w-full py-2.5 rounded-2xl bg-red-50 text-red-600 text-xs font-extrabold">Reset Simulasi</button>
      </div>
    `;
  }

  global.PesaninRoles = {
    renderAuthPage,
    renderStoreDashboard,
    renderDriverDashboard,
    renderAdminDashboard
  };
})(window);
