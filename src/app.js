// Main PESANIN Application Controller, Modals, Demo Mode & Event Delegation
(function(global) {
  const fmtRp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');
  let outlets = [];
  let activeMap = null;
  let pickerMap = null;
  let demoTimer = null;
  let payCountdownTimer = null;

  const state = {
    loading: true,
    dark: false,
    tab: 'beranda', // beranda | pesanan | voucher | akun | toko | driver | admin
    authMode: 'login',
    showAuthModal: false,
    selectedOutletId: null,
    activeOrderId: null,
    search: '',
    catFilter: 'Semua',
    quickFilter: null,
    sortBy: 'terdekat',
    pageLimit: 20,
    menuSearch: '',
    menuCat: 'Semua',
    storeOutletId: 1,
    storeOutletSearch: '',
    driverTyping: false,
    demoBanner: null,
    cart: { outletId: null, items: [] },
    checkout: {
      ambilSendiri: false,
      jadwalOffsetMin: 0,
      voucherCode: '',
      useCoins: false,
      patunganCount: 1,
      metode: 'saldo',
      vaBank: 'BCA',
      ewalletPin: '',
      cardNum: '',
      cardExpiry: '',
      cardCvv: '',
      qrisSec: 120
    },
    modal: null, // { type, data }
    pendingSwapItem: null
  };

  function showToast(msg, type) {
    const host = document.getElementById('toast-host');
    if (!host) return;
    const el = document.createElement('div');
    const bg = type === 'error' ? 'bg-red-600' : type === 'success' ? 'bg-emerald-600' : 'bg-slate-900 dark:bg-slate-700';
    el.className = `${bg} text-white text-xs font-bold px-4 py-2.5 rounded-2xl shadow-lg transition-all duration-300 opacity-0 translate-y-2 max-w-xs text-center`;
    el.textContent = msg;
    host.appendChild(el);
    requestAnimationFrame(() => { el.classList.remove('opacity-0', 'translate-y-2'); });
    setTimeout(() => {
      el.classList.add('opacity-0', 'translate-y-2');
      setTimeout(() => el.remove(), 300);
    }, 2800);
  }

  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => showToast(successMsg || 'Disalin!', 'success')).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); showToast(successMsg || 'Disalin!', 'success'); }
    catch (e) { showToast('Gagal menyalin teks.', 'error'); }
    ta.remove();
  }

  function getAppContext() {
    const user = global.PesaninDB.getCurrentUser();
    const defaultAddr = user
      ? global.PesaninDB.getDefaultAddress(user.id)
      : { id: 'guest-crb', label: 'Cirebon Pusat', detail: 'Alun-Alun Kejaksan, Cirebon', lat: -6.7145, lng: 108.5525, is_default: true };
    return { state, outlets, user, defaultAddr };
  }

  function render() {
    const root = document.getElementById('app-root');
    if (!root) return;
    document.documentElement.classList.toggle('dark', state.dark);

    if (state.loading) {
      root.innerHTML = `
        <div class="max-w-md mx-auto min-h-screen bg-white dark:bg-slate-900 p-4 space-y-4 animate-pulse">
          <div class="h-10 bg-slate-200 dark:bg-slate-800 rounded-xl"></div>
          <div class="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div class="h-20 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>
          <div class="space-y-3">${[1,2,3,4].map(() => `<div class="h-24 bg-slate-200 dark:bg-slate-800 rounded-2xl"></div>`).join('')}</div>
        </div>
      `;
      return;
    }

    const app = getAppContext();

    if (!app.user && state.showAuthModal) {
      root.innerHTML = global.PesaninRoles.renderAuthPage(state.authMode);
      if (global.lucide) global.lucide.createIcons();
      return;
    }

    let content = '';
    if (state.tab === 'toko') content = global.PesaninRoles.renderStoreDashboard(app);
    else if (state.tab === 'driver') content = global.PesaninRoles.renderDriverDashboard(app);
    else if (state.tab === 'admin') content = global.PesaninRoles.renderAdminDashboard(app);
    else if (state.selectedOutletId) content = global.PesaninBuyer.renderOutletDetail(app);
    else if (state.tab === 'pesanan') content = global.PesaninBuyer.renderOrders(app);
    else if (state.tab === 'voucher') content = global.PesaninBuyer.renderVouchersPage(app);
    else if (state.tab === 'akun') content = global.PesaninBuyer.renderAccountPage(app);
    else content = global.PesaninBuyer.renderHome(app);

    const isRoleView = ['toko', 'driver', 'admin'].includes(state.tab);

    root.innerHTML = `
      <div class="max-w-md md:max-w-3xl mx-auto min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col relative shadow-sm">
        ${state.demoBanner ? `
          <div class="sticky top-0 z-50 bg-slate-900 text-white px-4 py-2.5 flex items-center justify-between gap-2 text-xs shadow-md">
            <div class="min-w-0">
              <span class="px-1.5 py-0.5 rounded bg-[#FF5A1F] text-[10px] font-extrabold mr-1.5">DEMO x30</span>
              <span class="font-semibold">${state.demoBanner}</span>
            </div>
            <button data-action="stop-demo-mode" class="shrink-0 px-2.5 py-1 rounded-lg bg-red-600 text-white text-[11px] font-bold">Berhenti</button>
          </div>
        ` : ''}

        <main class="flex-1 pb-20">${content}
          <footer class="px-4 py-4 text-center text-[10px] text-slate-400">
            Aplikasi simulasi, tidak ada transaksi sungguhan. Nama merek hanya untuk simulasi.
          </footer>
        </main>

        ${!isRoleView ? `
          <nav class="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-md md:max-w-3xl z-40 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-t border-slate-200 dark:border-slate-800 grid grid-cols-4 py-1.5">
            ${[
              { id: 'beranda', label: 'Beranda', icon: 'home' },
              { id: 'pesanan', label: 'Pesanan', icon: 'receipt' },
              { id: 'voucher', label: 'Voucher', icon: 'ticket' },
              { id: 'akun', label: 'Akun', icon: 'user' }
            ].map(t => `
              <button data-action="nav" data-tab="${t.id}" class="flex flex-col items-center justify-center py-1 text-[10px] font-bold ${state.tab === t.id && !state.selectedOutletId ? 'text-[#FF5A1F]' : 'text-slate-400'}">
                <i data-lucide="${t.icon}" class="w-5 h-5 mb-0.5"></i>
                <span>${t.label}</span>
              </button>
            `).join('')}
          </nav>
        ` : ''}

        ${renderModal(app)}
      </div>
    `;

    if (global.lucide) global.lucide.createIcons();
    mountPostRenderMaps(app);
    bindInputEvents();
    const sent = document.getElementById('infinite-scroll-sentinel');
    if (sent && typeof IntersectionObserver !== 'undefined') {
      const obs = new IntersectionObserver(entries => {
        if (entries[0] && entries[0].isIntersecting) {
          obs.disconnect();
          if (state.pageLimit < outlets.length) {
            state.pageLimit += 20;
            render();
          }
        }
      }, { rootMargin: '120px' });
      obs.observe(sent);
    }
  }

  function mountPostRenderMaps(app) {
    if (activeMap) { try { activeMap.destroy(); } catch (e) {} activeMap = null; }
    if (pickerMap) { try { pickerMap.destroy(); } catch (e) {} pickerMap = null; }

    if (state.selectedOutletId && document.getElementById('outlet-route-map')) {
      const o = outlets.find(x => x.id === state.selectedOutletId);
      if (o) {
        activeMap = global.PesaninMap.mountMap('outlet-route-map', {
          mode: 'route',
          outletLat: o.lat, outletLng: o.lng,
          lat: app.defaultAddr.lat, lng: app.defaultAddr.lng,
          driverProgress: 0
        });
      }
    }

    if (state.tab === 'pesanan' && state.activeOrderId && document.getElementById('track-route-map')) {
      const db = global.PesaninDB.getState();
      const o = db.orders.find(x => x.id === state.activeOrderId);
      if (o && !o.ambil_sendiri) {
        const prog = o.status === 'driver_ke_toko' ? 0.2 : o.status === 'mengantar' ? Math.min(0.95, 0.25 + ((o.elapsed_virtual_sec - 22) / 14) * 0.7) : o.status === 'tiba' ? 1 : 0;
        activeMap = global.PesaninMap.mountMap('track-route-map', {
          mode: 'route',
          outletLat: o.outlet_lat, outletLng: o.outlet_lng,
          lat: o.alamat?.lat || app.defaultAddr.lat,
          lng: o.alamat?.lng || app.defaultAddr.lng,
          driverProgress: prog
        });
      }
    }

    if (state.modal?.type === 'address' && document.getElementById('addr-picker-map')) {
      const d = state.modal.data;
      pickerMap = global.PesaninMap.mountMap('addr-picker-map', {
        mode: 'picker',
        lat: d.lat, lng: d.lng,
        onPick(lat, lng) {
          state.modal.data.lat = lat;
          state.modal.data.lng = lng;
          const lbl = document.getElementById('picked-coords');
          if (lbl) lbl.textContent = `Koordinat: ${lat}, ${lng}`;
        }
      });
    }
  }

  function renderModal(app) {
    if (!state.modal) return '';
    const { type, data } = state.modal;
    const db = global.PesaninDB.getState();

    let body = '';
    if (type === 'menu-item') {
      const { outlet, menu } = data;
      body = `
        <div class="space-y-3">
          <div class="flex gap-3 items-center">
            ${global.PesaninSvg.renderFoodSvg(menu.svgType, outlet.brandName, outlet.brandColor, outlet.brandAccent, 'w-20 h-20')}
            <div>
              <div class="text-sm font-extrabold">${menu.name}</div>
              <div class="text-xs font-extrabold text-[#FF5A1F] mt-0.5">${fmtRp(menu.price)}</div>
              <div class="text-[11px] text-slate-500 mt-0.5">${menu.desc}</div>
            </div>
          </div>
          <form data-action="add-to-cart" class="space-y-2.5 text-xs">
            ${menu.options.pedas ? `
              <div>
                <label class="font-bold">Level Pedas</label>
                <select name="pedas" class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                  ${menu.options.pedas.map(p => `<option value="${p}">${p}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            ${menu.options.esGula ? `
              <div>
                <label class="font-bold">Es / Gula</label>
                <select name="esGula" class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                  ${menu.options.esGula.map(p => `<option value="${p}">${p}</option>`).join('')}
                </select>
              </div>
            ` : ''}
            <div>
              <label class="font-bold">Kemasan</label>
              <select name="kemasan" class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
                ${menu.options.kemasan.map(p => `<option value="${p}">${p}</option>`).join('')}
              </select>
            </div>
            <div>
              <label class="font-bold">Catatan Tambahan</label>
              <input name="note" type="text" placeholder="Mis. sambal dipisah, tanpa bawang..." class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
            </div>
            <div class="flex items-center justify-between pt-2">
              <span class="font-bold">Jumlah</span>
              <input name="qty" type="number" min="1" max="20" value="1" class="w-20 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-center font-bold"/>
            </div>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#FF5A1F] text-white font-extrabold">Tambah ke Keranjang</button>
          </form>
        </div>
      `;
    } else if (type === 'swap-cart') {
      body = `
        <div class="space-y-3 text-center">
          <div class="text-2xl">🛒</div>
          <div class="text-sm font-extrabold">Ganti Toko di Keranjang?</div>
          <p class="text-xs text-slate-500">Keranjang hanya bisa berisi menu dari 1 toko. Mengganti toko akan menghapus item sebelumnya.</p>
          <div class="flex gap-2">
            <button data-action="close-modal" class="flex-1 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-bold">Batal</button>
            <button data-action="confirm-swap-cart" class="flex-1 py-2 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold">Ganti & Tambah</button>
          </div>
        </div>
      `;
    } else if (type === 'address') {
      const addrs = app.user ? global.PesaninDB.getAddresses(app.user.id) : [];
      body = `
        <div class="space-y-3 text-xs">
          <div class="text-sm font-extrabold">Pilih & Atur Alamat</div>
          ${addrs.length ? `
            <div class="space-y-1.5 max-h-32 overflow-y-auto">
              ${addrs.map(a => `
                <button data-action="select-address" data-id="${a.id}" class="w-full p-2.5 rounded-xl border text-left flex justify-between items-center ${a.is_default ? 'border-[#FF5A1F] bg-orange-50/50 dark:bg-orange-950/30' : 'border-slate-200 dark:border-slate-700'}">
                  <div><span class="font-extrabold">${a.label}</span><div class="text-[11px] text-slate-500">${a.detail}</div></div>
                  ${a.is_default ? `<span class="text-[#FF5A1F] font-bold text-[10px]">Aktif</span>` : ''}
                </button>
              `).join('')}
            </div>
          ` : ''}
          <div id="addr-picker-map" class="w-full h-40 rounded-xl overflow-hidden border border-slate-200 dark:border-slate-700"></div>
          <div class="flex items-center justify-between">
            <span id="picked-coords" class="text-[10px] text-slate-500">Koordinat: ${data.lat}, ${data.lng}</span>
            <button data-action="use-my-location" class="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-600 font-bold text-[11px]">📍 Lokasi Saya</button>
          </div>
          <form data-action="save-address" class="space-y-2">
            <div class="flex gap-1.5">
              ${['Rumah', 'Kos', 'Kampus'].map(lbl => `
                <button type="button" data-action="fill-addr-label" data-lbl="${lbl}" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 font-bold">${lbl}</button>
              `).join('')}
            </div>
            <input id="addr-label-input" name="label" type="text" required value="${data.label || 'Rumah'}" placeholder="Nama alamat (Rumah/Kos/Kantor)" class="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
            <input name="detail" type="text" required value="${data.detail || ''}" placeholder="Alamat lengkap & patokan..." class="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
            <button type="submit" class="w-full py-2.5 rounded-xl bg-[#FF5A1F] text-white font-extrabold">Simpan & Pakai Alamat</button>
          </form>
        </div>
      `;
    } else if (type === 'checkout') {
      body = renderCheckoutBody(app);
    } else if (type === 'topup') {
      body = `
        <div class="space-y-3 text-xs">
          <div class="text-sm font-extrabold">Top Up Saldo Simulasi</div>
          <div class="grid grid-cols-2 gap-2">
            ${[50000, 100000, 250000, 500000].map(amt => `
              <button data-action="do-topup" data-amount="${amt}" class="py-2.5 rounded-xl bg-orange-50 dark:bg-orange-950/40 text-[#FF5A1F] font-extrabold border border-orange-200">${fmtRp(amt)}</button>
            `).join('')}
          </div>
        </div>
      `;
    } else if (type === 'notifications') {
      const list = db.notifications.filter(n => !n.user_id || n.user_id === app.user?.id);
      body = `
        <div class="space-y-2.5 text-xs">
          <div class="flex items-center justify-between">
            <span class="text-sm font-extrabold">Pusat Notifikasi</span>
            <button data-action="mark-all-read" class="text-[#FF5A1F] font-bold">Tandai Dibaca</button>
          </div>
          <div class="max-h-72 overflow-y-auto space-y-2">
            ${list.length === 0 ? `<div class="text-center text-slate-400 py-6">Belum ada notifikasi.</div>` : list.map(n => `
              <div class="p-2.5 rounded-xl ${n.is_read ? 'bg-slate-50 dark:bg-slate-800/50' : 'bg-orange-50 dark:bg-orange-950/30 border border-orange-200'}">
                <div class="font-extrabold">${n.title}</div>
                <div class="text-slate-600 dark:text-slate-300 mt-0.5">${n.body}</div>
              </div>
            `).join('')}
          </div>
        </div>
      `;
    } else if (type === 'favorites') {
      const favIds = app.user ? db.favorites.filter(f => f.user_id === app.user.id).map(f => f.outlet_id) : [];
      const favOutlets = outlets.filter(o => favIds.includes(o.id));
      body = `
        <div class="space-y-2.5 text-xs">
          <div class="text-sm font-extrabold">Outlet Favorit (${favOutlets.length})</div>
          ${favOutlets.length === 0 ? `<div class="text-center text-slate-400 py-6">Belum ada outlet favorit.</div>` : favOutlets.map(o => `
            <button data-action="open-outlet" data-id="${o.id}" class="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between text-left">
              <span class="font-bold">${o.name}</span><span class="text-[#FF5A1F] font-bold">Buka</span>
            </button>
          `).join('')}
        </div>
      `;
    } else if (type === 'faq') {
      body = `
        <div class="space-y-2.5 text-xs">
          <div class="text-sm font-extrabold">Pusat Bantuan (FAQ)</div>
          <div class="space-y-2 max-h-72 overflow-y-auto">
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="font-bold">Apakah ini transaksi uang asli?</div><div class="text-slate-500 mt-0.5">Tidak. Semua saldo, koin, pembayaran, dan driver di PESANIN hanya simulasi.</div></div>
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="font-bold">Bagaimana cara kerja koin?</div><div class="text-slate-500 mt-0.5">Dapatkan 1 koin tiap Rp1.000 saat pesanan tiba (+5% untuk PESANIN Plus). Koin bisa dipakai hingga 50% total tagihan.</div></div>
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800"><div class="font-bold">Apa itu Mode Demo?</div><div class="text-slate-500 mt-0.5">Mode Demo menjalankan 1 alur pemesanan penuh otomatis dengan kecepatan x30 agar kamu bisa melihat semua fitur langsung.</div></div>
          </div>
        </div>
      `;
    } else if (type === 'call') {
      body = `
        <div class="text-center space-y-4 py-4">
          <div class="mx-auto w-16 h-16">${global.PesaninDrivers.renderDriverAvatar(data.driver, 'w-16 h-16')}</div>
          <div>
            <div class="text-base font-extrabold">${data.driver.name}</div>
            <div class="text-xs text-emerald-500 font-bold animate-pulse mt-0.5">Panggilan Simulasi Terhubung... 00:12</div>
            <div class="text-[11px] text-slate-400 mt-1">${data.driver.plate} • ${data.driver.bike}</div>
          </div>
          <button data-action="close-modal" class="px-6 py-2.5 rounded-full bg-red-600 text-white text-xs font-extrabold">Tutup Panggilan</button>
        </div>
      `;
    } else if (type === 'review') {
      const o = data.order;
      body = `
        <form data-action="submit-review" data-id="${o.id}" class="space-y-3 text-xs">
          <div class="text-sm font-extrabold">Ulasan & Tip Driver</div>
          <div class="grid grid-cols-2 gap-2">
            <div><label class="font-bold">Rating Toko (1-5)</label><input name="rating_toko" type="number" min="1" max="5" value="5" class="mt-1 w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"/></div>
            <div><label class="font-bold">Rating Driver (1-5)</label><input name="rating_driver" type="number" min="1" max="5" value="5" class="mt-1 w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800"/></div>
          </div>
          <div>
            <label class="font-bold">Suka Menu (👍)</label>
            <div class="flex flex-wrap gap-1.5 mt-1">
              ${o.items.map(i => `
                <label class="flex items-center gap-1 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 cursor-pointer">
                  <input type="checkbox" name="like_${i.menuId}" checked /><span>👍 ${i.name}</span>
                </label>
              `).join('')}
            </div>
          </div>
          <div>
            <label class="font-bold">Komentar</label>
            <textarea name="komentar" rows="2" placeholder="Ceritakan pengalamanmu..." class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"></textarea>
          </div>
          <div>
            <label class="font-bold">Unggah Foto (Opsional)</label>
            <input id="review-photo-input" type="file" accept="image/*" class="mt-1 block w-full text-[11px]"/>
          </div>
          ${!o.ambil_sendiri ? `
            <div>
              <label class="font-bold">Tip Driver (Opsional)</label>
              <select name="tip" class="mt-1 w-full px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800">
                <option value="0">Tanpa Tip</option>
                <option value="5000">Rp5.000</option>
                <option value="10000">Rp10.000</option>
                <option value="20000">Rp20.000</option>
              </select>
            </div>
          ` : ''}
          <button type="submit" class="w-full py-2.5 rounded-xl bg-[#FF5A1F] text-white font-extrabold">Kirim Ulasan</button>
        </form>
      `;
    } else if (type === 'complaint') {
      const o = data.order;
      body = `
        <form data-action="submit-complaint" data-id="${o.id}" class="space-y-3 text-xs">
          <div class="text-sm font-extrabold">Laporkan Masalah</div>
          <p class="text-[11px] text-slate-500">Laporan akan diproses dengan refund otomatis sebagian ke saldo virtualmu.</p>
          <div>
            <label class="font-bold">Kategori Masalah</label>
            <select name="kategori" class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800">
              <option value="Item Kurang">Item Kurang</option>
              <option value="Salah Pesanan">Salah Pesanan</option>
              <option value="Terlambat">Pengantaran Terlambat</option>
              <option value="Kualitas Makanan">Kualitas Makanan</option>
            </select>
          </div>
          <div>
            <label class="font-bold">Deskripsi Singkat</label>
            <textarea name="deskripsi" required rows="2" placeholder="Jelaskan kendala yang dialami..." class="mt-1 w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"></textarea>
          </div>
          <button type="submit" class="w-full py-2.5 rounded-xl bg-amber-500 text-white font-extrabold">Kirim & Klaim Refund</button>
        </form>
      `;
    }

    return `
      <div id="modal-backdrop" class="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4">
        <div class="w-full max-w-md bg-white dark:bg-slate-900 rounded-t-3xl sm:rounded-3xl p-4 max-h-[90vh] overflow-y-auto shadow-2xl relative">
          <button data-action="close-modal" class="absolute top-3.5 right-3.5 w-7 h-7 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-500"><i data-lucide="x" class="w-4 h-4"></i></button>
          ${body}
        </div>
      </div>
    `;
  }

  function renderCheckoutBody(app) {
    const { state, outlets, user, defaultAddr } = app;
    const db = global.PesaninDB.getState();
    const outlet = outlets.find(o => o.id === state.cart.outletId);
    if (!outlet) return `<div>Keranjang kosong.</div>`;

    const subtotal = state.cart.items.reduce((s, i) => s + i.price * i.qty, 0);
    const dist = global.PesaninGen.haversineKm(defaultAddr.lat, defaultAddr.lng, outlet.lat, outlet.lng);
    const hasPlus = user && global.PesaninDB.hasActivePlus(user.profile);
    const ship = global.PesaninVouchers.calcShipping(dist, state.checkout.ambilSendiri, subtotal, hasPlus);
    const eta = global.PesaninVouchers.calcEtaRange(outlet.cookMinutes, dist, state.checkout.ambilSendiri);

    const orderCount = user ? db.orders.filter(o => o.user_id === user.id).length : 0;
    const vRes = state.checkout.voucherCode
      ? global.PesaninVouchers.evaluateVoucher(state.checkout.voucherCode, {
          subtotal, ongkir: ship.ongkir, ambilSendiri: state.checkout.ambilSendiri,
          outletCategory: outlet.category, orderCount, disabledVouchers: db.voucher_settings
        })
      : { valid: false, discount: 0, reason: '' };

    const afterDisc = Math.max(0, subtotal + ship.ongkir - (vRes.valid ? vRes.discount : 0));
    const maxCoinUse = user ? Math.min(user.profile.koin, Math.floor(afterDisc * 0.5)) : 0;
    const coinUsed = state.checkout.useCoins ? maxCoinUse : 0;
    const grandTotal = Math.max(0, afterDisc - coinUsed);
    const splitEach = Math.ceil(grandTotal / (state.checkout.patunganCount || 1));

    const vaNum = '8801' + String(outlet.id).padStart(4, '0') + '991234';

    return `
      <div class="space-y-3 text-xs">
        <div class="text-sm font-extrabold">Checkout — ${outlet.name}</div>

        <!-- Diantar vs Ambil Sendiri -->
        <div class="grid grid-cols-2 gap-2">
          <button data-action="set-delivery-mode" data-mode="deliver" class="py-2 rounded-xl font-bold border ${!state.checkout.ambilSendiri ? 'bg-orange-50 dark:bg-orange-950/40 border-[#FF5A1F] text-[#FF5A1F]' : 'border-slate-200 dark:border-slate-700'}">🛵 Diantar (${eta})</button>
          <button data-action="set-delivery-mode" data-mode="pickup" class="py-2 rounded-xl font-bold border ${state.checkout.ambilSendiri ? 'bg-orange-50 dark:bg-orange-950/40 border-[#FF5A1F] text-[#FF5A1F]' : 'border-slate-200 dark:border-slate-700'}">🏃 Ambil Sendiri (Gratis)</button>
        </div>

        ${!state.checkout.ambilSendiri ? `
          <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
            <div class="min-w-0 pr-2">
              <div class="font-bold">${defaultAddr.label} (${dist} km)</div>
              <div class="text-[11px] text-slate-500 truncate">${defaultAddr.detail}</div>
            </div>
            <button data-action="open-address-modal" class="shrink-0 text-[#FF5A1F] font-bold">Ubah</button>
          </div>
        ` : ''}

        ${ship.blocked ? `<div class="p-2.5 rounded-xl bg-red-50 text-red-600 font-bold">⚠️ Jarak ${dist} km (>20 km) di luar jangkauan antar. Pilih Ambil Sendiri atau ubah alamat.</div>` : ''}

        <!-- Jadwal -->
        <div class="flex items-center justify-between gap-2">
          <span class="font-bold">Waktu Pesan:</span>
          <select id="jadwal-select" class="px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 font-semibold">
            <option value="0" ${state.checkout.jadwalOffsetMin === 0 ? 'selected' : ''}>Pesan Sekarang</option>
            <option value="30" ${state.checkout.jadwalOffsetMin === 30 ? 'selected' : ''}>Terjadwal +30 menit</option>
            <option value="60" ${state.checkout.jadwalOffsetMin === 60 ? 'selected' : ''}>Terjadwal +1 jam</option>
            <option value="120" ${state.checkout.jadwalOffsetMin === 120 ? 'selected' : ''}>Terjadwal +2 jam</option>
            <option value="180" ${state.checkout.jadwalOffsetMin === 180 ? 'selected' : ''}>Terjadwal +3 jam</option>
          </select>
        </div>

        <!-- Items -->
        <div class="space-y-1.5 border-y border-slate-100 dark:border-slate-800 py-2">
          ${state.cart.items.map((it, idx) => `
            <div class="flex items-center justify-between">
              <div class="min-w-0 pr-2">
                <div class="font-bold truncate">${it.qty}x ${it.name}</div>
                <div class="text-[10px] text-slate-400 truncate">${[it.pedas, it.esGula, it.kemasan, it.note].filter(Boolean).join(' • ')}</div>
              </div>
              <div class="flex items-center gap-1.5 shrink-0">
                <button data-action="cart-qty" data-idx="${idx}" data-delta="-1" class="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 font-bold">-</button>
                <button data-action="cart-qty" data-idx="${idx}" data-delta="1" class="w-5 h-5 rounded bg-slate-100 dark:bg-slate-800 font-bold">+</button>
                <span class="font-bold w-16 text-right">${fmtRp(it.price * it.qty)}</span>
              </div>
            </div>
          `).join('')}
        </div>

        <!-- Voucher -->
        <div class="space-y-1.5">
          <div class="flex gap-1.5">
            <input id="voucher-input" type="text" value="${state.checkout.voucherCode}" placeholder="Kode voucher (mis. DISKON50)" class="flex-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 uppercase outline-none"/>
            <button data-action="apply-voucher-btn" class="px-3 py-1.5 rounded-xl bg-slate-200 dark:bg-slate-700 font-bold">Pakai</button>
            <button data-action="best-voucher-btn" class="px-3 py-1.5 rounded-xl bg-orange-50 text-[#FF5A1F] font-bold">Terbaik</button>
          </div>
          ${state.checkout.voucherCode ? (vRes.valid
            ? `<div class="text-[11px] text-emerald-600 font-bold">✅ Voucher ${vRes.voucher.code} aktif (-${fmtRp(vRes.discount)})</div>`
            : `<div class="text-[11px] text-red-500 font-bold">❌ ${vRes.reason}</div>`) : ''}
        </div>

        <!-- Koin -->
        <label class="flex items-center justify-between p-2 rounded-xl bg-amber-50/70 dark:bg-amber-950/30 cursor-pointer">
          <span>🪙 Pakai ${maxCoinUse} koin (-${fmtRp(maxCoinUse)})</span>
          <input id="use-coins-toggle" type="checkbox" ${state.checkout.useCoins ? 'checked' : ''} ${maxCoinUse <= 0 ? 'disabled' : ''}/>
        </label>

        <!-- Patungan 1-5 Orang -->
        <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 flex items-center justify-between">
          <div>
            <div class="font-bold">Patungan (${state.checkout.patunganCount} orang)</div>
            <div class="text-[11px] text-[#FF5A1F] font-extrabold">${fmtRp(splitEach)} / orang</div>
          </div>
          <div class="flex items-center gap-1.5">
            <select id="patungan-select" class="px-2 py-1 rounded-lg bg-white dark:bg-slate-700 font-bold">
              ${[1,2,3,4,5].map(n => `<option value="${n}" ${state.checkout.patunganCount === n ? 'selected' : ''}>${n} org</option>`).join('')}
            </select>
            <button data-action="copy-patungan" data-total="${grandTotal}" data-each="${splitEach}" class="px-2.5 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 font-bold">Salin</button>
          </div>
        </div>

        <!-- Metode Pembayaran -->
        <div class="space-y-1.5">
          <div class="font-bold">Metode Pembayaran</div>
          <select id="metode-select" class="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 font-bold">
            <option value="saldo" ${state.checkout.metode === 'saldo' ? 'selected' : ''}>Saldo PESANIN (${fmtRp(user?.profile?.saldo || 0)})</option>
            <option value="gopay" ${state.checkout.metode === 'gopay' ? 'selected' : ''}>GoPay (PIN Demo: 123456)</option>
            <option value="ovo" ${state.checkout.metode === 'ovo' ? 'selected' : ''}>OVO (PIN Demo: 123456)</option>
            <option value="dana" ${state.checkout.metode === 'dana' ? 'selected' : ''}>DANA (PIN Demo: 123456)</option>
            <option value="shopeepay" ${state.checkout.metode === 'shopeepay' ? 'selected' : ''}>ShopeePay (PIN Demo: 123456)</option>
            <option value="qris" ${state.checkout.metode === 'qris' ? 'selected' : ''}>QRIS</option>
            <option value="va" ${state.checkout.metode === 'va' ? 'selected' : ''}>Virtual Account (BCA/BRI/Mandiri/BNI)</option>
            <option value="kartu" ${state.checkout.metode === 'kartu' ? 'selected' : ''}>Kartu Kredit / Debit</option>
            <option value="cod" ${state.checkout.metode === 'cod' ? 'selected' : ''}>Bayar di Tempat (COD)</option>
          </select>

          ${['gopay','ovo','dana','shopeepay'].includes(state.checkout.metode) ? `
            <input id="ewallet-pin-input" type="password" maxlength="6" value="${state.checkout.ewalletPin}" placeholder="Masukkan PIN 6 digit (Demo: 123456)" class="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
          ` : ''}

          ${state.checkout.metode === 'qris' ? `
            <div class="p-3 rounded-xl bg-white dark:bg-slate-800 border text-center space-y-1">
              <svg viewBox="0 0 80 80" class="w-24 h-24 mx-auto border p-1 bg-white">
                <rect x="4" y="4" width="22" height="22" fill="#111"/><rect x="8" y="8" width="14" height="14" fill="#fff"/><rect x="11" y="11" width="8" height="8" fill="#111"/>
                <rect x="54" y="4" width="22" height="22" fill="#111"/><rect x="58" y="8" width="14" height="14" fill="#fff"/><rect x="61" y="11" width="8" height="8" fill="#111"/>
                <rect x="4" y="54" width="22" height="22" fill="#111"/><rect x="8" y="58" width="14" height="14" fill="#fff"/><rect x="11" y="61" width="8" height="8" fill="#111"/>
                <rect x="34" y="34" width="12" height="12" fill="#FF5A1F"/>
                <rect x="34" y="10" width="8" height="8" fill="#111"/><rect x="54" y="34" width="10" height="8" fill="#111"/><rect x="34" y="54" width="16" height="10" fill="#111"/><rect x="58" y="56" width="12" height="12" fill="#111"/>
              </svg>
              ${state.checkout.qrisSec > 0
                ? `<div class="text-[11px] font-bold">Scan QRIS Simulasi • Berlaku <span id="pay-cd">${state.checkout.qrisSec}</span> dtk</div>`
                : `<div class="text-[11px] font-bold text-red-600">Kode QRIS kedaluwarsa. <button type="button" data-action="refresh-pay-cd" class="underline text-[#FF5A1F] ml-1">Perbarui QR</button></div>`}
            </div>
          ` : ''}

          ${state.checkout.metode === 'va' ? `
            <div class="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 space-y-1">
              <div class="flex gap-1">
                ${['BCA','BRI','Mandiri','BNI'].map(b => `
                  <button type="button" data-action="set-va-bank" data-bank="${b}" class="flex-1 py-1 rounded-lg font-bold ${state.checkout.vaBank === b ? 'bg-[#FF5A1F] text-white' : 'bg-white dark:bg-slate-700'}">${b}</button>
                `).join('')}
              </div>
              ${state.checkout.qrisSec > 0
                ? `<div class="font-extrabold text-center pt-1">VA ${state.checkout.vaBank}: ${vaNum} (<span id="pay-cd">${state.checkout.qrisSec}</span>s)</div>`
                : `<div class="font-extrabold text-center pt-1 text-red-600">VA kedaluwarsa. <button type="button" data-action="refresh-pay-cd" class="underline text-[#FF5A1F] ml-1">Perbarui VA</button></div>`}
            </div>
          ` : ''}

          ${state.checkout.metode === 'kartu' ? `
            <div class="space-y-1.5">
              <input id="card-num-input" type="text" maxlength="19" value="${state.checkout.cardNum}" placeholder="Nomor Kartu 16 digit (mis. 4111 2222 3333 4444)" class="w-full px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
              <div class="grid grid-cols-2 gap-1.5">
                <input id="card-exp-input" type="text" maxlength="5" value="${state.checkout.cardExpiry}" placeholder="MM/YY (mis. 12/28)" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
                <input id="card-cvv-input" type="password" maxlength="4" value="${state.checkout.cardCvv}" placeholder="CVV (3-4 digit)" class="px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 outline-none"/>
              </div>
            </div>
          ` : ''}
        </div>

        <!-- Ringkasan & Tombol Bayar -->
        <div class="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1">
          <div class="flex justify-between"><span>Subtotal</span><span>${fmtRp(subtotal)}</span></div>
          <div class="flex justify-between"><span>Ongkir ${ship.plusFree ? '(Gratis Plus)' : ''}</span><span>${fmtRp(ship.ongkir)}</span></div>
          ${vRes.valid ? `<div class="flex justify-between text-emerald-600"><span>Diskon Voucher</span><span>-${fmtRp(vRes.discount)}</span></div>` : ''}
          ${coinUsed > 0 ? `<div class="flex justify-between text-amber-600"><span>Potongan Koin</span><span>-${fmtRp(coinUsed)}</span></div>` : ''}
          <div class="flex justify-between text-sm font-extrabold pt-1"><span>Total Bayar</span><span class="text-[#FF5A1F]">${fmtRp(grandTotal)}</span></div>
        </div>

        <button data-action="place-order" ${ship.blocked ? 'disabled' : ''} class="w-full py-3 rounded-2xl bg-[#FF5A1F] text-white font-extrabold text-sm disabled:opacity-40 hover:bg-orange-600 transition">
          Bayar & Pesan Sekarang
        </button>
      </div>
    `;
  }

  function bindInputEvents() {
    const hs = document.getElementById('home-search-input');
    if (hs) {
      hs.oninput = e => { state.search = e.target.value; state.pageLimit = 20; render(); const el = document.getElementById('home-search-input'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
      hs.onkeydown = e => {
        if (e.key === 'Enter' && state.search.trim()) {
          const db = global.PesaninDB.getState();
          if (!db.searchHistory.includes(state.search.trim())) {
            db.searchHistory.unshift(state.search.trim());
            db.searchHistory = db.searchHistory.slice(0, 6);
            global.PesaninDB.saveStore();
          }
        }
      };
    }
    const ms = document.getElementById('menu-search-input');
    if (ms) ms.oninput = e => { state.menuSearch = e.target.value; render(); const el = document.getElementById('menu-search-input'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); } };
    const ss = document.getElementById('sort-select');
    if (ss) ss.onchange = e => { state.sortBy = e.target.value; render(); };
    const sos = document.getElementById('store-outlet-select');
    if (sos) sos.onchange = e => { state.storeOutletId = Number(e.target.value); render(); };
    const sosearch = document.getElementById('store-outlet-search');
    if (sosearch) sosearch.oninput = e => {
      state.storeOutletSearch = e.target.value;
      const sq = state.storeOutletSearch.trim().toLowerCase();
      if (sq) {
        const match = outlets.find(o => o.name.toLowerCase().includes(sq) || String(o.id) === sq.replace('#',''));
        if (match) state.storeOutletId = match.id;
      }
      render();
      const el = document.getElementById('store-outlet-search');
      if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    };

    // Checkout live inputs
    const js = document.getElementById('jadwal-select');
    if (js) js.onchange = e => { state.checkout.jadwalOffsetMin = Number(e.target.value); render(); };
    const uct = document.getElementById('use-coins-toggle');
    if (uct) uct.onchange = e => { state.checkout.useCoins = e.target.checked; render(); };
    const ps = document.getElementById('patungan-select');
    if (ps) ps.onchange = e => { state.checkout.patunganCount = Number(e.target.value); render(); };
    const met = document.getElementById('metode-select');
    if (met) met.onchange = e => { state.checkout.metode = e.target.value; state.checkout.qrisSec = 120; render(); };
    const ep = document.getElementById('ewallet-pin-input');
    if (ep) ep.oninput = e => { state.checkout.ewalletPin = e.target.value; };
    const cn = document.getElementById('card-num-input');
    if (cn) cn.oninput = e => { state.checkout.cardNum = e.target.value; };
    const ce = document.getElementById('card-exp-input');
    if (ce) ce.oninput = e => { state.checkout.cardExpiry = e.target.value; };
    const cc = document.getElementById('card-cvv-input');
    if (cc) cc.oninput = e => { state.checkout.cardCvv = e.target.value; };
  }

  function addItemToCart(outlet, menu, formObj) {
    const qty = Math.max(1, Number(formObj.qty) || 1);
    const entry = {
      menuId: menu.id,
      name: menu.name,
      price: menu.price,
      svgType: menu.svgType,
      qty,
      pedas: formObj.pedas || '',
      esGula: formObj.esGula || '',
      kemasan: formObj.kemasan || '',
      note: formObj.note || ''
    };
    if (state.cart.outletId && state.cart.outletId !== outlet.id && state.cart.items.length > 0) {
      state.pendingSwapItem = { outletId: outlet.id, entry };
      state.modal = { type: 'swap-cart' };
      render();
      return;
    }
    state.cart.outletId = outlet.id;
    state.cart.items.push(entry);
    state.modal = null;
    showToast(`${menu.name} ditambahkan ke keranjang!`, 'success');
    render();
  }

  function handlePlaceOrder() {
    const app = getAppContext();
    if (!app.user) { state.modal = null; state.showAuthModal = true; render(); return; }
    const db = global.PesaninDB.getState();
    const outlet = outlets.find(o => o.id === state.cart.outletId);
    if (!outlet || state.cart.items.length === 0) return;

    const subtotal = state.cart.items.reduce((s, i) => s + i.price * i.qty, 0);
    const dist = global.PesaninGen.haversineKm(app.defaultAddr.lat, app.defaultAddr.lng, outlet.lat, outlet.lng);
    const hasPlus = global.PesaninDB.hasActivePlus(app.user.profile);
    const ship = global.PesaninVouchers.calcShipping(dist, state.checkout.ambilSendiri, subtotal, hasPlus);
    if (ship.blocked) { showToast('Jarak >20 km di luar jangkauan.', 'error'); return; }

    // Payment method validations
    const m = state.checkout.metode;
    if (['gopay','ovo','dana','shopeepay'].includes(m) && state.checkout.ewalletPin !== '123456') {
      showToast('PIN e-wallet salah! Gunakan PIN demo: 123456', 'error'); return;
    }
    if ((m === 'qris' || m === 'va') && state.checkout.qrisSec <= 0) {
      showToast('Kode QRIS/VA sudah kedaluwarsa. Klik Perbarui dulu.', 'error'); return;
    }
    if (m === 'kartu') {
      const digits = (state.checkout.cardNum || '').replace(/\D/g, '');
      if (digits.length < 13 || digits.length > 19) { showToast('Nomor kartu harus 13-19 digit.', 'error'); return; }
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test((state.checkout.cardExpiry || '').trim())) { showToast('Format masa berlaku harus MM/YY (mis. 12/28).', 'error'); return; }
      if (!/^\d{3,4}$/.test((state.checkout.cardCvv || '').trim())) { showToast('CVV harus 3 atau 4 digit angka.', 'error'); return; }
    }

    const orderCount = db.orders.filter(o => o.user_id === app.user.id).length;
    const vRes = state.checkout.voucherCode
      ? global.PesaninVouchers.evaluateVoucher(state.checkout.voucherCode, {
          subtotal, ongkir: ship.ongkir, ambilSendiri: state.checkout.ambilSendiri,
          outletCategory: outlet.category, orderCount, disabledVouchers: db.voucher_settings
        })
      : { valid: false, discount: 0 };

    const afterDisc = Math.max(0, subtotal + ship.ongkir - (vRes.valid ? vRes.discount : 0));
    const maxCoinUse = Math.min(app.user.profile.koin, Math.floor(afterDisc * 0.5));
    const coinUsed = state.checkout.useCoins ? maxCoinUse : 0;
    const total = Math.max(0, afterDisc - coinUsed);

    try {
      const order = global.PesaninDB.placeOrder(app.user.id, {
        outlet,
        items: state.cart.items,
        subtotal,
        ongkir: ship.ongkir,
        diskon: vRes.valid ? vRes.discount : 0,
        koin_dipakai: coinUsed,
        total,
        metode: m,
        voucher: vRes.valid ? vRes.voucher.code : null,
        ambil_sendiri: state.checkout.ambilSendiri,
        jadwal: state.checkout.jadwalOffsetMin > 0 ? new Date(Date.now() + state.checkout.jadwalOffsetMin * 60000).toISOString() : null,
        alamat: app.defaultAddr,
        distance_km: dist
      });
      state.cart = { outletId: null, items: [] };
      state.modal = null;
      state.selectedOutletId = null;
      state.tab = 'pesanan';
      state.activeOrderId = order.id;
      if (global.PesaninSound) global.PesaninSound.play('order_accepted');
      showToast('Pesanan berhasil dibuat!', 'success');
      render();
    } catch (err) {
      showToast(err.message, 'error');
    }
  }

  // AUTOMATED DEMO MODE (x30)
  function stopDemoMode() {
    if (demoTimer) { clearTimeout(demoTimer); demoTimer = null; }
    state.demoBanner = null;
    global.PesaninDB.getState().simSpeed = 1;
    render();
  }

  function startDemoMode() {
    stopDemoMode();
    const user = global.PesaninDB.demoLogin('pembeli');
    const db = global.PesaninDB.getState();
    db.simSpeed = 30;
    const defaultAddr = global.PesaninDB.getDefaultAddress(user.id);
    const nearbyOutlet = outlets
      .map(o => ({ ...o, d: global.PesaninGen.haversineKm(defaultAddr.lat, defaultAddr.lng, o.lat, o.lng) }))
      .sort((a, b) => a.d - b.d)[0];
    const menus = global.PesaninGen.getOutletMenu(nearbyOutlet);

    state.tab = 'beranda';
    state.selectedOutletId = nearbyOutlet.id;
    state.demoBanner = `1/5 Memilih outlet terdekat: ${nearbyOutlet.name}`;
    render();

    demoTimer = setTimeout(() => {
      state.cart = {
        outletId: nearbyOutlet.id,
        items: [{ menuId: menus[0].id, name: menus[0].name, price: menus[0].price, svgType: menus[0].svgType, qty: 1, pedas: 'Sedang', kemasan: 'Kemasan Standar', note: 'Demo otomatis' }]
      };
      state.checkout.ambilSendiri = false;
      state.checkout.voucherCode = 'HEMAT10K';
      state.checkout.metode = 'saldo';
      state.demoBanner = `2/5 Menambahkan ${menus[0].name} & cek voucher terbaik...`;
      state.modal = { type: 'checkout' };
      render();

      demoTimer = setTimeout(() => {
        state.demoBanner = '3/5 Membayar dengan Saldo Virtual & melacak driver (x30)...';
        handlePlaceOrder();

        const waitFinish = setInterval(() => {
          if (!state.demoBanner) { clearInterval(waitFinish); return; }
          const ord = global.PesaninDB.getState().orders.find(x => x.id === state.activeOrderId);
          if (ord && ord.status === 'driver_ke_toko' && !(db.chats[ord.id] || []).some(c => c.from === 'user')) {
            db.chats[ord.id].push({ from: 'user', text: 'Posisi dimana pak?', at: new Date().toISOString() });
            db.chats[ord.id].push({ from: 'driver', text: global.PesaninDrivers.replyToUser(ord.driver, 'Posisi dimana pak?'), at: new Date().toISOString() });
            state.demoBanner = '4/5 Chat driver aktif & pesanan sedang diantar (x30)...';
            render();
          }
          if (ord && ord.status === 'tiba') {
            clearInterval(waitFinish);
            state.demoBanner = '5/5 Pesanan tiba! Memberi ulasan bintang 5 otomatis...';
            try {
              global.PesaninDB.submitReview(ord.id, user.id, {
                rating_toko: 5, rating_driver: 5,
                komentar: 'Demo Mode PESANIN mantap! Cepat & lengkap.',
                suka_menu: { [ord.items[0].menuId]: 1 }, tip: 5000
              });
            } catch (e) {}
            render();
            demoTimer = setTimeout(() => {
              stopDemoMode();
              showToast('Tur Mode Demo selesai!', 'success');
            }, 2500);
          }
        }, 500);
      }, 1800);
    }, 1500);
  }

  // GLOBAL EVENT DELEGATION
  document.addEventListener('click', e => {
    const btn = e.target.closest('[data-action]');
    if (!btn) {
      if (e.target.id === 'modal-backdrop') { state.modal = null; render(); }
      return;
    }
    const act = btn.dataset.action;
    const app = getAppContext();
    const db = global.PesaninDB.getState();

    if (act === 'close-modal') { state.modal = null; render(); }
    else if (act === 'toggle-theme') { state.dark = !state.dark; render(); }
    else if (act === 'toggle-sound') { const m = global.PesaninSound.toggleMute(); showToast(m ? 'Suara notifikasi dimatikan' : 'Suara notifikasi diaktifkan', 'info'); render(); }
    else if (act === 'nav') { state.tab = btn.dataset.tab; state.selectedOutletId = null; state.activeOrderId = null; render(); }
    else if (act === 'open-auth') { state.showAuthModal = true; render(); }
    else if (act === 'set-auth-mode') { state.authMode = btn.dataset.mode; render(); }
    else if (act === 'signout') { global.PesaninDB.signOut(); state.showAuthModal = true; state.tab = 'beranda'; render(); }
    else if (act === 'demo-login') {
      const role = btn.dataset.role;
      global.PesaninDB.demoLogin(role);
      state.showAuthModal = false;
      state.tab = role === 'pembeli' ? 'beranda' : role;
      showToast(`Masuk sebagai ${role.toUpperCase()}`, 'success');
      render();
    }
    else if (act === 'quick-search') { state.search = btn.dataset.q; state.pageLimit = 20; render(); }
    else if (act === 'clear-search') { state.search = ''; render(); }
    else if (act === 'set-cat') { state.catFilter = btn.dataset.cat; state.pageLimit = 20; render(); }
    else if (act === 'toggle-quick-filter') { state.quickFilter = state.quickFilter === btn.dataset.filter ? null : btn.dataset.filter; state.pageLimit = 20; render(); }
    else if (act === 'apply-quick-filter') { state.quickFilter = btn.dataset.filter; state.pageLimit = 20; render(); }
    else if (act === 'reset-filters') { state.search = ''; state.catFilter = 'Semua'; state.quickFilter = null; render(); }
    else if (act === 'load-more-outlets') { state.pageLimit += 20; render(); }
    else if (act === 'load-all-outlets') { state.pageLimit = 1000; render(); }
    else if (act === 'open-outlet') { state.selectedOutletId = Number(btn.dataset.id); state.menuSearch = ''; state.menuCat = 'Semua'; state.modal = null; render(); window.scrollTo(0, 0); }
    else if (act === 'close-outlet') { state.selectedOutletId = null; render(); }
    else if (act === 'toggle-fav') {
      if (!app.user) { state.showAuthModal = true; render(); return; }
      global.PesaninDB.toggleFavorite(app.user.id, Number(btn.dataset.id));
      render();
    }
    else if (act === 'share-outlet') { copyText(`Lihat outlet #${btn.dataset.id} di PESANIN!`, 'Tautan outlet disalin!'); }
    else if (act === 'set-menu-cat') { state.menuCat = btn.dataset.cat; render(); }
    else if (act === 'open-menu-modal') {
      const o = outlets.find(x => x.id === Number(btn.dataset.outlet));
      const m = global.PesaninGen.getOutletMenu(o).find(x => x.id === btn.dataset.menu);
      state.modal = { type: 'menu-item', data: { outlet: o, menu: m } };
      render();
    }
    else if (act === 'confirm-swap-cart') {
      if (state.pendingSwapItem) {
        state.cart = { outletId: state.pendingSwapItem.outletId, items: [state.pendingSwapItem.entry] };
        state.pendingSwapItem = null;
      }
      state.modal = null;
      showToast('Keranjang diganti ke toko baru!', 'success');
      render();
    }
    else if (act === 'open-checkout') { state.modal = { type: 'checkout' }; render(); }
    else if (act === 'set-delivery-mode') { state.checkout.ambilSendiri = btn.dataset.mode === 'pickup'; render(); }
    else if (act === 'cart-qty') {
      const idx = Number(btn.dataset.idx);
      const delta = Number(btn.dataset.delta);
      const item = state.cart.items[idx];
      if (item) {
        item.qty += delta;
        if (item.qty <= 0) state.cart.items.splice(idx, 1);
        if (state.cart.items.length === 0) { state.cart.outletId = null; state.modal = null; }
        render();
      }
    }
    else if (act === 'apply-voucher-btn') {
      const inp = document.getElementById('voucher-input');
      state.checkout.voucherCode = (inp?.value || '').trim().toUpperCase();
      render();
    }
    else if (act === 'best-voucher-btn') {
      const o = outlets.find(x => x.id === state.cart.outletId);
      const subtotal = state.cart.items.reduce((s, i) => s + i.price * i.qty, 0);
      const dist = global.PesaninGen.haversineKm(app.defaultAddr.lat, app.defaultAddr.lng, o.lat, o.lng);
      const hasPlus = app.user && global.PesaninDB.hasActivePlus(app.user.profile);
      const ship = global.PesaninVouchers.calcShipping(dist, state.checkout.ambilSendiri, subtotal, hasPlus);
      const best = global.PesaninVouchers.findBestVoucher({
        subtotal, ongkir: ship.ongkir, ambilSendiri: state.checkout.ambilSendiri,
        outletCategory: o.category, orderCount: app.user ? db.orders.filter(x => x.user_id === app.user.id).length : 0,
        disabledVouchers: db.voucher_settings
      });
      if (best) { state.checkout.voucherCode = best.voucher.code; showToast(`Voucher terbaik ${best.voucher.code} dipilih!`, 'success'); }
      else showToast('Belum ada voucher yang memenuhi syarat.', 'error');
      render();
    }
    else if (act === 'set-va-bank') { state.checkout.vaBank = btn.dataset.bank; render(); }
    else if (act === 'refresh-pay-cd') { state.checkout.qrisSec = 120; render(); }
    else if (act === 'copy-patungan') {
      copyText(`Patungan PESANIN: Total ${fmtRp(btn.dataset.total)} ÷ ${state.checkout.patunganCount} orang = ${fmtRp(btn.dataset.each)}/orang.`, 'Ringkasan patungan disalin!');
    }
    else if (act === 'place-order') { handlePlaceOrder(); }
    else if (act === 'claim-checkin') {
      if (!app.user) { state.showAuthModal = true; render(); return; }
      try { const res = global.PesaninDB.claimCheckin(app.user.id); showToast(`Check-in H${res.streak}: +${res.reward} koin!`, 'success'); render(); }
      catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'open-address-modal') {
      state.modal = { type: 'address', data: { lat: app.defaultAddr.lat, lng: app.defaultAddr.lng, label: app.defaultAddr.label, detail: app.defaultAddr.detail } };
      render();
    }
    else if (act === 'fill-addr-label') {
      const inp = document.getElementById('addr-label-input');
      if (inp) inp.value = btn.dataset.lbl;
    }
    else if (act === 'select-address') {
      if (app.user) global.PesaninDB.setDefaultAddress(app.user.id, btn.dataset.id);
      state.modal = null;
      showToast('Alamat aktif diperbarui!', 'success');
      render();
    }
    else if (act === 'use-my-location') {
      if (!navigator.geolocation) { showToast('Browser tidak mendukung geolokasi.', 'error'); return; }
      navigator.geolocation.getCurrentPosition(
        pos => {
          const lat = +pos.coords.latitude.toFixed(5);
          const lng = +pos.coords.longitude.toFixed(5);
          if (state.modal?.type === 'address') { state.modal.data.lat = lat; state.modal.data.lng = lng; }
          if (pickerMap) pickerMap.setCenter(lat, lng);
          const lbl = document.getElementById('picked-coords');
          if (lbl) lbl.textContent = `Koordinat: ${lat}, ${lng}`;
          showToast('Lokasi ditemukan!', 'success');
        },
        () => showToast('Izin lokasi ditolak. Geser pin secara manual di peta.', 'error'),
        { timeout: 6000 }
      );
    }
    else if (act === 'open-notifications') { state.modal = { type: 'notifications' }; render(); }
    else if (act === 'mark-all-read') { db.notifications.forEach(n => { n.is_read = true; }); global.PesaninDB.saveStore(); render(); }
    else if (act === 'open-topup') { state.modal = { type: 'topup' }; render(); }
    else if (act === 'do-topup') {
      if (!app.user) return;
      global.PesaninDB.topUpSaldo(app.user.id, Number(btn.dataset.amount));
      state.modal = null;
      showToast('Saldo virtual bertambah!', 'success');
      render();
    }
    else if (act === 'open-favorites-modal') { state.modal = { type: 'favorites' }; render(); }
    else if (act === 'open-faq-modal') { state.modal = { type: 'faq' }; render(); }
    else if (act === 'enable-browser-notif') {
      if (typeof Notification === 'undefined') { showToast('Browser tidak mendukung notifikasi.', 'error'); return; }
      Notification.requestPermission().then(p => showToast(p === 'granted' ? 'Notifikasi diizinkan!' : 'Izin notifikasi ditolak.', p === 'granted' ? 'success' : 'error'));
    }
    else if (act === 'subscribe-plus') {
      if (!app.user) { state.showAuthModal = true; render(); return; }
      try { global.PesaninDB.subscribePlus(app.user.id); showToast('PESANIN Plus aktif 30 hari!', 'success'); render(); }
      catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'copy-voucher') { copyText(btn.dataset.code, `Kode ${btn.dataset.code} disalin!`); }
    else if (act === 'track-order') { state.activeOrderId = btn.dataset.id; render(); }
    else if (act === 'close-track') { state.activeOrderId = null; render(); }
    else if (act === 'set-sim-speed') { db.simSpeed = Number(btn.dataset.speed); global.PesaninDB.saveStore(); render(); }
    else if (act === 'cancel-order') {
      try { global.PesaninDB.cancelAndRefundOrder(btn.dataset.id); showToast('Pesanan dibatalkan & saldo/koin direfund!', 'success'); render(); }
      catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'reorder') {
      const ord = db.orders.find(x => x.id === btn.dataset.id);
      if (ord) {
        state.cart = { outletId: ord.outlet_id, items: ord.items.map(i => ({ ...i })) };
        state.modal = { type: 'checkout' };
        render();
      }
    }
    else if (act === 'copy-receipt') {
      const ord = db.orders.find(x => x.id === btn.dataset.id);
      if (ord) {
        const txt = `STRUK PESANIN #${ord.id.slice(-6).toUpperCase()}\n${ord.outlet_name}\n` +
          ord.items.map(i => `${i.qty}x ${i.name} = ${fmtRp(i.price * i.qty)}`).join('\n') +
          `\nOngkir: ${fmtRp(ord.ongkir)}\nDiskon: -${fmtRp(ord.diskon)}\nTotal: ${fmtRp(ord.total)} (${ord.metode.toUpperCase()})`;
        copyText(txt, 'Struk disalin!');
      }
    }
    else if (act === 'quick-chat') {
      const id = btn.dataset.id;
      const text = btn.dataset.text;
      const ord = db.orders.find(x => x.id === id);
      if (!ord || !ord.driver) return;
      db.chats[id] = db.chats[id] || [];
      db.chats[id].push({ from: 'user', text, at: new Date().toISOString() });
      state.driverTyping = true;
      render();
      setTimeout(() => {
        state.driverTyping = false;
        db.chats[id].push({ from: 'driver', text: global.PesaninDrivers.replyToUser(ord.driver, text), at: new Date().toISOString() });
        if (global.PesaninSound) global.PesaninSound.play('chat');
        global.PesaninDB.saveStore();
        render();
      }, 650);
    }
    else if (act === 'open-call-sim') {
      const ord = db.orders.find(x => x.id === btn.dataset.id);
      if (ord?.driver) { state.modal = { type: 'call', data: { driver: ord.driver } }; render(); }
    }
    else if (act === 'open-review-modal') {
      const ord = db.orders.find(x => x.id === btn.dataset.id);
      if (ord) { state.modal = { type: 'review', data: { order: ord } }; render(); }
    }
    else if (act === 'open-complaint-modal') {
      const ord = db.orders.find(x => x.id === btn.dataset.id);
      if (ord) { state.modal = { type: 'complaint', data: { order: ord } }; render(); }
    }
    else if (act === 'start-demo-mode') { startDemoMode(); }
    else if (act === 'stop-demo-mode') { stopDemoMode(); }
    // Store, Driver, Admin actions
    else if (act === 'store-ready') {
      const o = db.orders.find(x => x.id === btn.dataset.id);
      if (o) { o.status = o.ambil_sendiri ? 'siap_diambil' : 'mengantar'; o.elapsed_virtual_sec = 25; global.PesaninDB.saveStore(); showToast('Status pesanan diperbarui!', 'success'); render(); }
    }
    else if (act === 'store-reject') {
      try { global.PesaninDB.cancelAndRefundOrder(btn.dataset.id); showToast('Pesanan ditolak & direfund otomatis.', 'success'); render(); }
      catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'toggle-stock') { global.PesaninDB.toggleStock(Number(btn.dataset.outlet), btn.dataset.menu); render(); }
    else if (act === 'toggle-driver-online') { db.driverOnline = !db.driverOnline; global.PesaninDB.saveStore(); render(); }
    else if (act === 'driver-complete') {
      const o = db.orders.find(x => x.id === btn.dataset.id);
      if (o) {
        o.status = 'tiba';
        o.elapsed_virtual_sec = 40;
        db.driverEarnings = (db.driverEarnings || 0) + Math.round((o.ongkir || 0) * 0.8) + (o.tip || 0);
        global.PesaninDB.saveStore();
        showToast('Pengantaran selesai! Pendapatan bertambah.', 'success');
        render();
      }
    }
    else if (act === 'toggle-voucher') { global.PesaninDB.toggleVoucherActive(btn.dataset.code); render(); }
    else if (act === 'reset-simulation') {
      global.PesaninDB.resetSimulation();
      state.cart = { outletId: null, items: [] };
      state.selectedOutletId = null;
      state.activeOrderId = null;
      state.tab = 'beranda';
      state.showAuthModal = true;
      showToast('Simulasi berhasil direset!', 'success');
      render();
    }
  });

  document.addEventListener('submit', e => {
    const form = e.target.closest('form[data-action]');
    if (!form) return;
    e.preventDefault();
    const act = form.dataset.action;
    const fd = new FormData(form);
    const app = getAppContext();
    const db = global.PesaninDB.getState();

    if (act === 'submit-auth') {
      try {
        if (state.authMode === 'register') global.PesaninDB.signUp(fd.get('email'), fd.get('password'), fd.get('name'));
        else global.PesaninDB.signIn(fd.get('email'), fd.get('password'));
        state.showAuthModal = false;
        showToast('Selamat datang di PESANIN!', 'success');
        render();
      } catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'add-to-cart') {
      const { outlet, menu } = state.modal.data;
      addItemToCart(outlet, menu, Object.fromEntries(fd.entries()));
    }
    else if (act === 'save-address') {
      if (!app.user) { state.showAuthModal = true; state.modal = null; render(); return; }
      global.PesaninDB.saveAddress(app.user.id, {
        label: fd.get('label'),
        detail: fd.get('detail'),
        lat: state.modal.data.lat,
        lng: state.modal.data.lng,
        is_default: true
      });
      state.modal = null;
      showToast('Alamat disimpan!', 'success');
      render();
    }
    else if (act === 'redeem-referral') {
      try { global.PesaninDB.redeemReferral(app.user.id, fd.get('code')); showToast('+100 Koin dari kode ajak!', 'success'); render(); }
      catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'send-chat') {
      const id = form.dataset.id;
      const msg = (fd.get('msg') || '').trim();
      const ord = db.orders.find(x => x.id === id);
      if (!msg || !ord?.driver) return;
      db.chats[id] = db.chats[id] || [];
      db.chats[id].push({ from: 'user', text: msg, at: new Date().toISOString() });
      form.reset();
      state.driverTyping = true;
      render();
      setTimeout(() => {
        state.driverTyping = false;
        db.chats[id].push({ from: 'driver', text: global.PesaninDrivers.replyToUser(ord.driver, msg), at: new Date().toISOString() });
        if (global.PesaninSound) global.PesaninSound.play('chat');
        global.PesaninDB.saveStore();
        render();
      }, 650);
    }
    else if (act === 'submit-review') {
      const ordId = form.dataset.id;
      const ord = db.orders.find(x => x.id === ordId);
      const suka = {};
      ord.items.forEach(i => { if (fd.get('like_' + i.menuId)) suka[i.menuId] = 1; });
      const fileInp = document.getElementById('review-photo-input');
      const finish = (photoUrl) => {
        try {
          global.PesaninDB.submitReview(ordId, app.user.id, {
            rating_toko: Number(fd.get('rating_toko')) || 5,
            rating_driver: Number(fd.get('rating_driver')) || 5,
            komentar: fd.get('komentar'),
            foto_data_url: photoUrl,
            suka_menu: suka,
            tip: Number(fd.get('tip')) || 0
          });
          state.modal = null;
          showToast('Terima kasih atas ulasanmu!', 'success');
          render();
        } catch (err) { showToast(err.message, 'error'); }
      };
      if (fileInp && fileInp.files && fileInp.files[0]) {
        const reader = new FileReader();
        reader.onload = ev => {
          const img = new Image();
          img.onload = () => {
            const c = document.createElement('canvas');
            const scale = Math.min(1, 240 / img.width);
            c.width = img.width * scale;
            c.height = img.height * scale;
            c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
            finish(c.toDataURL('image/jpeg', 0.65));
          };
          img.src = ev.target.result;
        };
        reader.readAsDataURL(fileInp.files[0]);
      } else {
        finish(null);
      }
    }
    else if (act === 'submit-complaint') {
      try {
        const comp = global.PesaninDB.submitComplaint(form.dataset.id, app.user.id, fd.get('kategori'), fd.get('deskripsi'));
        state.modal = null;
        showToast(`Komplain diproses! Refund ${fmtRp(comp.refund_amount)} masuk saldo.`, 'success');
        render();
      } catch (err) { showToast(err.message, 'error'); }
    }
    else if (act === 'admin-broadcast') {
      global.PesaninDB.pushNotification(null, fd.get('title'), fd.get('body'), 'promo');
      form.reset();
      showToast('Promo dikirim ke notifikasi pengguna!', 'success');
    }
  });

  // REALTIME SIMULATION TICKER & COUNTDOWN
  setInterval(() => {
    const db = global.PesaninDB.getState();
    const changed = global.PesaninDB.advanceActiveOrders(db.simSpeed || 1);
    if (changed && state.tab === 'pesanan') render();
    if (state.modal?.type === 'checkout' && (state.checkout.metode === 'qris' || state.checkout.metode === 'va')) {
      if (state.checkout.qrisSec > 0) {
        state.checkout.qrisSec -= 1;
        const cd = document.getElementById('pay-cd');
        if (cd) cd.textContent = state.checkout.qrisSec;
        if (state.checkout.qrisSec === 0) render();
      }
    }
  }, 1000);

  // BOOT
  window.addEventListener('DOMContentLoaded', () => {
    outlets = global.PesaninGen.generateOutlets();
    if (!global.PesaninDB.getCurrentUser()) {
      global.PesaninDB.demoLogin('pembeli');
    }
    setTimeout(() => {
      state.loading = false;
      render();
    }, 280);
  });
})(window);
