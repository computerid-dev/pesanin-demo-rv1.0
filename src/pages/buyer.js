// Buyer Views: Beranda, Toko, Keranjang/Checkout, Pelacakan/Pesanan, Voucher/Plus, Akun/FAQ
(function(global) {
  const fmtRp = n => 'Rp' + Math.round(n || 0).toLocaleString('id-ID');

  function getGreetingSlot() {
    const h = new Date().getHours();
    if (h >= 5 && h < 11) return { label: 'Sarapan', cats: ['Kopi', 'Roti & Kue', 'Nusantara'] };
    if (h >= 11 && h < 15) return { label: 'Makan Siang', cats: ['Nusantara', 'Cepat Saji', 'Ayam & Bebek', 'Mie & Bakso', 'Jepang'] };
    if (h >= 15 && h < 18) return { label: 'Sore Santai', cats: ['Kopi', 'Minuman', 'Dessert', 'Roti & Kue'] };
    return { label: 'Makan Malam', cats: ['Nusantara', 'Jepang', 'Korea', 'Mie & Bakso', 'Cepat Saji'] };
  }

  function renderHome(app) {
    const { state, outlets, user, defaultAddr } = app;
    const db = global.PesaninDB.getState();
    const slot = getGreetingSlot();
    const today = new Date().toISOString().slice(0, 10);
    const checkedToday = user?.profile?.last_checkin === today;
    const unreadCount = db.notifications.filter(n => (!n.user_id || n.user_id === user?.id) && !n.is_read).length;

    // Enrich with distance
    const enriched = outlets.map(o => {
      const dist = global.PesaninGen.haversineKm(defaultAddr.lat, defaultAddr.lng, o.lat, o.lng);
      const isOpen = global.PesaninGen.isOutletOpen(o);
      return { ...o, dist, isOpen };
    });

    // Apply search & filters
    let filtered = enriched;
    const q = (state.search || '').trim().toLowerCase();
    if (q) {
      filtered = filtered.filter(o =>
        o.name.toLowerCase().includes(q) ||
        o.brandName.toLowerCase().includes(q) ||
        o.category.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
      );
    }
    if (state.catFilter && state.catFilter !== 'Semua') {
      filtered = filtered.filter(o => o.category === state.catFilter);
    }
    if (state.quickFilter === 'buka') filtered = filtered.filter(o => o.isOpen);
    if (state.quickFilter === 'promo') filtered = filtered.filter(o => o.promoText || o.isFlashSale);
    if (state.quickFilter === 'rating45') filtered = filtered.filter(o => o.rating >= 4.5);
    if (state.quickFilter === 'dekat3') filtered = filtered.filter(o => o.dist <= 3);

    if (state.sortBy === 'terdekat') filtered.sort((a, b) => a.dist - b.dist);
    else if (state.sortBy === 'rating') filtered.sort((a, b) => b.rating - a.rating);
    else if (state.sortBy === 'termurah') filtered.sort((a, b) => a.avgPrice - b.avgPrice);
    else filtered.sort((a, b) => a.dist - b.dist);

    const visible = filtered.slice(0, state.pageLimit);
    const flashOutlets = enriched.filter(o => o.isFlashSale).slice(0, 10);

    // Pesan lagi & Untuk kamu
    const pastOrders = user ? db.orders.filter(o => o.user_id === user.id).slice(0, 5) : [];
    const favIds = user ? db.favorites.filter(f => f.user_id === user.id).map(f => f.outlet_id) : [];
    const favCats = new Set(enriched.filter(o => favIds.includes(o.id)).map(o => o.category));
    const forYou = enriched
      .filter(o => slot.cats.includes(o.category) || favCats.has(o.category))
      .sort((a, b) => a.dist - b.dist)
      .slice(0, 8);

    const cats = ['Semua', 'Cepat Saji', 'Kopi', 'Minuman', 'Nusantara', 'Ayam & Bebek', 'Mie & Bakso', 'Jepang', 'Korea', 'Roti & Kue', 'Dessert'];

    return `
      <div class="space-y-4 pb-6">
        <!-- Top Header -->
        <div class="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-100 dark:border-slate-800 px-4 pt-3 pb-2.5">
          <div class="flex items-center justify-between gap-2">
            <button data-action="open-address-modal" class="flex items-center gap-1.5 min-w-0 text-left">
              <span class="w-8 h-8 rounded-full bg-orange-50 dark:bg-orange-950/50 text-[#FF5A1F] flex items-center justify-center shrink-0">
                <i data-lucide="map-pin" class="w-4 h-4"></i>
              </span>
              <div class="min-w-0">
                <div class="text-[10px] font-semibold uppercase tracking-wide text-slate-400">Kirim ke</div>
                <div class="text-xs font-bold truncate flex items-center gap-1">
                  <span>${defaultAddr.label}</span>
                  <span class="text-slate-400 font-normal truncate">${defaultAddr.detail}</span>
                  <i data-lucide="chevron-down" class="w-3.5 h-3.5 shrink-0 text-[#FF5A1F]"></i>
                </div>
              </div>
            </button>
            <div class="flex items-center gap-1.5 shrink-0">
              ${user ? `
                <button data-action="nav" data-tab="voucher" class="px-2 py-1 rounded-full bg-amber-50 dark:bg-amber-950/50 border border-amber-200 dark:border-amber-800 text-amber-700 dark:text-amber-300 text-[11px] font-bold flex items-center gap-1">
                  <span>🪙</span><span>${user.profile.koin}</span>
                </button>
              ` : ''}
              <button data-action="open-notifications" class="relative w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
                <i data-lucide="bell" class="w-4 h-4"></i>
                ${unreadCount > 0 ? `<span class="absolute -top-0.5 -right-0.5 w-4 h-4 rounded-full bg-[#FF5A1F] text-white text-[9px] font-bold flex items-center justify-center">${unreadCount}</span>` : ''}
              </button>
              <button data-action="toggle-sound" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center" title="Suara Notifikasi">
                <i data-lucide="${global.PesaninSound && global.PesaninSound.isMuted() ? 'volume-x' : 'volume-2'}" class="w-4 h-4"></i>
              </button>
              <button data-action="toggle-theme" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center" title="Mode Terang/Gelap">
                <i data-lucide="${state.dark ? 'sun' : 'moon'}" class="w-4 h-4"></i>
              </button>
            </div>
          </div>

          <!-- Search Input -->
          <div class="mt-2.5 relative">
            <i data-lucide="search" class="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2"></i>
            <input id="home-search-input" type="text" value="${(state.search || '').replace(/"/g, '&quot;')}"
              placeholder="Cari restoran, kopi, boba, atau kota..."
              class="w-full pl-9 pr-8 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#FF5A1F] focus:bg-white dark:focus:bg-slate-900 outline-none transition" />
            ${state.search ? `<button data-action="clear-search" class="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"><i data-lucide="x" class="w-3.5 h-3.5"></i></button>` : ''}
          </div>
          ${!state.search && db.searchHistory?.length ? `
            <div class="flex items-center gap-1.5 mt-2 overflow-x-auto no-scrollbar pb-0.5">
              <span class="text-[10px] text-slate-400 shrink-0">Populer:</span>
              ${db.searchHistory.slice(0, 5).map(h => `
                <button data-action="quick-search" data-q="${h}" class="px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-medium hover:bg-orange-50 hover:text-[#FF5A1F] shrink-0">${h}</button>
              `).join('')}
            </div>
          ` : ''}
        </div>

        <div class="px-4 space-y-4">
          <!-- Promo Banners & Demo Mode CTA -->
          <div class="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <button data-action="apply-quick-filter" data-filter="promo" class="text-left p-3.5 rounded-2xl bg-gradient-to-br from-[#FF5A1F] to-orange-600 text-white shadow-sm hover:opacity-95 transition">
              <div class="text-[10px] font-bold uppercase tracking-wider opacity-90">Promo Spesial Hari Ini</div>
              <div class="text-sm font-extrabold mt-0.5">Diskon s.d. 50% + Gratis Ongkir</div>
              <div class="text-[11px] opacity-90 mt-1 flex items-center gap-1">Lihat outlet promo <i data-lucide="arrow-right" class="w-3 h-3"></i></div>
            </button>
            <button data-action="start-demo-mode" class="text-left p-3.5 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 dark:from-indigo-950 dark:to-slate-900 text-white shadow-sm hover:opacity-95 transition border border-slate-700">
              <div class="text-[10px] font-bold uppercase tracking-wider text-amber-300">Tur Otomatis x30</div>
              <div class="text-sm font-extrabold mt-0.5">Jalankan Mode Demo</div>
              <div class="text-[11px] text-slate-300 mt-1 flex items-center gap-1">Pesan otomatis dari awal s.d. ulasan <i data-lucide="play" class="w-3 h-3 fill-current"></i></div>
            </button>
          </div>

          <!-- Check-in Harian 7 Hari -->
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800/80 border border-slate-100 dark:border-slate-700/70 shadow-sm">
            <div class="flex items-center justify-between mb-2">
              <div>
                <div class="text-xs font-bold flex items-center gap-1.5"><span>🪙</span> Check-in Harian 7 Hari</div>
                <div class="text-[11px] text-slate-500 dark:text-slate-400">Klaim koin tiap hari, hari ke-7 dapat 500 koin!</div>
              </div>
              <button data-action="claim-checkin" ${checkedToday ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl text-xs font-bold ${checkedToday ? 'bg-slate-100 dark:bg-slate-700 text-slate-400 cursor-not-allowed' : 'bg-[#FF5A1F] text-white hover:bg-orange-600'}">
                ${checkedToday ? 'Sudah Klaim' : 'Klaim Hari Ini'}
              </button>
            </div>
            <div class="grid grid-cols-7 gap-1">
              ${global.PesaninDB.CHECKIN_REWARDS.map((rw, idx) => {
                const day = idx + 1;
                const streak = user?.profile?.checkin_streak || 0;
                const done = day <= streak;
                return `
                  <div class="text-center py-1.5 rounded-xl border text-[10px] font-bold ${done ? 'bg-orange-50 dark:bg-orange-950/50 border-[#FF5A1F] text-[#FF5A1F]' : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-500'}">
                    <div>H${day}</div>
                    <div class="text-[9px]">+${rw}</div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

          ${pastOrders.length > 0 ? `
            <div>
              <div class="flex items-center justify-between mb-2">
                <h2 class="text-sm font-extrabold">Pesan Lagi</h2>
                <button data-action="nav" data-tab="pesanan" class="text-xs font-semibold text-[#FF5A1F]">Lihat Semua</button>
              </div>
              <div class="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
                ${pastOrders.map(po => `
                  <button data-action="open-outlet" data-id="${po.outlet_id}" class="shrink-0 w-48 p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-left flex items-center gap-2.5 shadow-sm">
                    ${global.PesaninSvg.renderFoodSvg(po.items[0]?.svgType || 'burger', po.brandName, po.brandColor, null, 'w-12 h-12')}
                    <div class="min-w-0">
                      <div class="text-xs font-bold truncate">${po.outlet_name}</div>
                      <div class="text-[10px] text-slate-500 truncate">${po.items.length} item • ${fmtRp(po.total)}</div>
                    </div>
                  </button>
                `).join('')}
              </div>
            </div>
          ` : ''}

          <!-- Flash Sale Strip -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <h2 class="text-sm font-extrabold flex items-center gap-1.5"><span class="text-[#FF5A1F]">⚡</span> Flash Sale 30%</h2>
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-300">Outlet Pilihan</span>
            </div>
            <div class="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              ${flashOutlets.map(o => `
                <button data-action="open-outlet" data-id="${o.id}" class="shrink-0 w-44 p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-orange-200 dark:border-orange-900/60 text-left shadow-sm hover:border-[#FF5A1F] transition">
                  <div class="flex items-center gap-2">
                    ${global.PesaninSvg.renderFoodSvg(o.heroSvg, o.brandName, o.brandColor, o.brandAccent, 'w-12 h-12')}
                    <div class="min-w-0">
                      <span class="inline-block text-[9px] font-extrabold px-1.5 py-0.5 rounded bg-red-500 text-white">-30%</span>
                      <div class="text-xs font-bold truncate mt-0.5">${o.brandName}</div>
                      <div class="text-[10px] text-slate-500 truncate">${o.city} • ${o.dist} km</div>
                    </div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Untuk Kamu (Time-aware) -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <h2 class="text-sm font-extrabold">Untuk Kamu (${slot.label})</h2>
              <span class="text-[11px] text-slate-400">Sesuai waktu & favorit</span>
            </div>
            <div class="flex gap-2.5 overflow-x-auto no-scrollbar pb-1">
              ${forYou.map(o => `
                <button data-action="open-outlet" data-id="${o.id}" class="shrink-0 w-44 p-2.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-left shadow-sm">
                  <div class="flex items-center gap-2">
                    ${global.PesaninSvg.renderFoodSvg(o.heroSvg, o.brandName, o.brandColor, o.brandAccent, 'w-11 h-11')}
                    <div class="min-w-0">
                      <div class="text-xs font-bold truncate">${o.brandName}</div>
                      <div class="text-[10px] text-slate-500 truncate">⭐ ${o.rating} • ${o.dist} km</div>
                      <div class="text-[10px] text-[#FF5A1F] font-semibold truncate">${o.category}</div>
                    </div>
                  </div>
                </button>
              `).join('')}
            </div>
          </div>

          <!-- Categories -->
          <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            ${cats.map(c => `
              <button data-action="set-cat" data-cat="${c}" class="shrink-0 px-3 py-1.5 rounded-full text-xs font-bold transition ${state.catFilter === c ? 'bg-[#FF5A1F] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">${c}</button>
            `).join('')}
          </div>

          <!-- Sort & Quick Filters -->
          <div class="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            <select id="sort-select" class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 outline-none">
              <option value="terdekat" ${state.sortBy === 'terdekat' ? 'selected' : ''}>Urut: Terdekat</option>
              <option value="rating" ${state.sortBy === 'rating' ? 'selected' : ''}>Urut: Rating Tertinggi</option>
              <option value="termurah" ${state.sortBy === 'termurah' ? 'selected' : ''}>Urut: Termurah</option>
            </select>
            ${[
              { id: 'buka', label: 'Buka Sekarang' },
              { id: 'promo', label: 'Promo' },
              { id: 'rating45', label: 'Rating 4.5+' },
              { id: 'dekat3', label: 'Dalam 3 km' }
            ].map(f => `
              <button data-action="toggle-quick-filter" data-filter="${f.id}" class="shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-semibold border transition ${state.quickFilter === f.id ? 'bg-orange-50 dark:bg-orange-950/50 border-[#FF5A1F] text-[#FF5A1F]' : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300'}">${f.label}</button>
            `).join('')}
          </div>

          <!-- Outlet List (20 per batch) -->
          <div>
            <div class="flex items-center justify-between mb-2">
              <h2 class="text-sm font-extrabold">Jelajah Outlet (${filtered.length} tersedia)</h2>
            </div>
            ${visible.length === 0 ? `
              <div class="p-8 text-center rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                <div class="text-2xl mb-1">🍽️</div>
                <div class="text-sm font-bold">Outlet tidak ditemukan</div>
                <div class="text-xs text-slate-500 mt-1">Coba ubah kata kunci atau filter pencarianmu.</div>
                <button data-action="reset-filters" class="mt-3 px-4 py-1.5 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold">Reset Filter</button>
              </div>
            ` : `
              <div class="grid grid-cols-1 md:grid-cols-2 gap-3">
                ${visible.map(o => {
                  const eta = global.PesaninVouchers.calcEtaRange(o.cookMinutes, o.dist, false);
                  return `
                    <button data-action="open-outlet" data-id="${o.id}" class="w-full p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700/80 shadow-sm hover:border-[#FF5A1F] transition text-left flex gap-3 items-center">
                      ${global.PesaninSvg.renderFoodSvg(o.heroSvg, o.brandName, o.brandColor, o.brandAccent, 'w-20 h-20')}
                      <div class="min-w-0 flex-1">
                        <div class="flex items-center gap-1.5 flex-wrap">
                          ${o.label ? `<span class="px-1.5 py-0.5 rounded text-[9px] font-extrabold ${o.isFlashSale ? 'bg-red-500 text-white' : 'bg-orange-100 dark:bg-orange-950 text-[#FF5A1F]'}">${o.label}</span>` : ''}
                          <span class="px-1.5 py-0.5 rounded text-[9px] font-bold ${o.isOpen ? 'bg-emerald-50 dark:bg-emerald-950 text-emerald-600 dark:text-emerald-300' : 'bg-slate-100 dark:bg-slate-700 text-slate-500'}">${o.isOpen ? 'Buka' : 'Tutup'}</span>
                        </div>
                        <div class="text-sm font-extrabold truncate mt-1">${o.name}</div>
                        <div class="text-[11px] text-slate-500 dark:text-slate-400 truncate">${o.category} • ~${fmtRp(o.avgPrice)}</div>
                        <div class="flex items-center gap-2 mt-1.5 text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                          <span>⭐ ${o.rating}</span>
                          <span>•</span>
                          <span>${o.dist} km</span>
                          <span>•</span>
                          <span>${eta}</span>
                        </div>
                      </div>
                    </button>
                  `;
                }).join('')}
              </div>
              ${visible.length < filtered.length ? `
                <div id="infinite-scroll-sentinel" class="mt-4 flex items-center justify-center gap-2">
                  <button data-action="load-more-outlets" class="px-4 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-orange-50 hover:text-[#FF5A1F] text-xs font-bold transition">
                    Muat 20 Lagi (${visible.length}/${filtered.length})
                  </button>
                  <button data-action="load-all-outlets" class="px-4 py-2 rounded-xl bg-orange-50 dark:bg-orange-950/50 text-[#FF5A1F] text-xs font-bold transition">
                    Tampilkan Semua (${filtered.length})
                  </button>
                </div>
              ` : ''}
            `}
          </div>
        </div>
      </div>
    `;
  }

  function renderOutletDetail(app) {
    const { state, outlets, user, defaultAddr } = app;
    const outlet = outlets.find(o => o.id === state.selectedOutletId);
    if (!outlet) return `<div class="p-6 text-center">Outlet tidak ditemukan.</div>`;

    const db = global.PesaninDB.getState();
    const menus = global.PesaninGen.getOutletMenu(outlet);
    const dist = global.PesaninGen.haversineKm(defaultAddr.lat, defaultAddr.lng, outlet.lat, outlet.lng);
    const isOpen = global.PesaninGen.isOutletOpen(outlet);
    const isFav = user ? global.PesaninDB.isFavorite(user.id, outlet.id) : false;
    const eta = global.PesaninVouchers.calcEtaRange(outlet.cookMinutes, dist, false);
    const reviews = db.reviews.filter(r => r.outlet_id === outlet.id);

    const mq = (state.menuSearch || '').trim().toLowerCase();
    const mcat = state.menuCat || 'Semua';
    const filteredMenus = menus.filter(m => {
      if (mcat !== 'Semua' && m.category !== mcat) return false;
      if (mq && !m.name.toLowerCase().includes(mq)) return false;
      return true;
    });

    const cartCount = state.cart.items.reduce((s, i) => s + i.qty, 0);
    const cartTotal = state.cart.items.reduce((s, i) => s + i.price * i.qty, 0);

    return `
      <div class="pb-24">
        <div class="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-100 dark:border-slate-800 px-4 py-3 flex items-center justify-between">
          <button data-action="close-outlet" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center"><i data-lucide="arrow-left" class="w-4 h-4"></i></button>
          <div class="text-xs font-extrabold truncate px-2">${outlet.name}</div>
          <div class="flex items-center gap-1.5">
            <button data-action="toggle-fav" data-id="${outlet.id}" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center ${isFav ? 'text-red-500' : ''}">
              <i data-lucide="heart" class="w-4 h-4 ${isFav ? 'fill-current' : ''}"></i>
            </button>
            <button data-action="share-outlet" data-id="${outlet.id}" class="w-8 h-8 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center">
              <i data-lucide="share-2" class="w-4 h-4"></i>
            </button>
          </div>
        </div>

        <div class="p-4 space-y-4">
          <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm flex gap-3 items-center">
            ${global.PesaninSvg.renderFoodSvg(outlet.heroSvg, outlet.brandName, outlet.brandColor, outlet.brandAccent, 'w-20 h-20')}
            <div class="min-w-0 flex-1">
              <div class="flex items-center gap-1.5">
                <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${isOpen ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-600'}">${isOpen ? 'Buka Sekarang' : 'Sedang Tutup'}</span>
                <span class="text-[11px] text-slate-400">${outlet.openHour}:00 - ${outlet.closeHour}:00</span>
              </div>
              <h1 class="text-base font-extrabold mt-1">${outlet.name}</h1>
              <div class="text-xs text-slate-500 mt-0.5">⭐ ${outlet.rating} (${outlet.reviewCount} ulasan) • ${dist} km • ${eta}</div>
              ${dist > 20 ? `<div class="mt-1 text-[11px] font-bold text-red-500">⚠️ Jarak >20 km (Di luar jangkauan antar, hanya bisa Ambil Sendiri)</div>` : ''}
            </div>
          </div>

          <!-- Denah Rute -->
          <div id="outlet-route-map" class="w-full h-40 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700"></div>

          <!-- Menu Search & Filter -->
          <div class="space-y-2">
            <input id="menu-search-input" type="text" value="${(state.menuSearch || '').replace(/"/g, '&quot;')}" placeholder="Cari menu di toko ini..."
              class="w-full px-3.5 py-2 text-xs rounded-xl bg-slate-100 dark:bg-slate-800 border border-transparent focus:border-[#FF5A1F] outline-none" />
            <div class="flex gap-1.5 overflow-x-auto no-scrollbar">
              ${['Semua', 'Makanan Utama', 'Minuman', 'Dessert'].map(mc => `
                <button data-action="set-menu-cat" data-cat="${mc}" class="shrink-0 px-3 py-1 rounded-full text-xs font-bold ${mcat === mc ? 'bg-[#FF5A1F] text-white' : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'}">${mc}</button>
              `).join('')}
            </div>
          </div>

          <!-- Daftar Menu -->
          <div class="space-y-2.5">
            ${filteredMenus.map(m => {
              const avail = global.PesaninDB.isMenuAvailable(outlet.id, m.id);
              const likes = global.PesaninDB.getMenuLikes(outlet.id, m.id, m.baseLikes);
              return `
                <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex gap-3 items-center ${!avail ? 'opacity-60' : ''}">
                  ${global.PesaninSvg.renderFoodSvg(m.svgType, outlet.brandName, outlet.brandColor, outlet.brandAccent, 'w-16 h-16')}
                  <div class="min-w-0 flex-1">
                    <div class="flex items-center gap-1.5">
                      ${m.isPaketHemat ? `<span class="px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 text-[9px] font-extrabold">PAKET HEMAT</span>` : ''}
                      ${m.isFlashSale ? `<span class="px-1.5 py-0.5 rounded bg-red-500 text-white text-[9px] font-extrabold">FLASH -30%</span>` : ''}
                      ${!avail ? `<span class="px-1.5 py-0.5 rounded bg-slate-200 text-slate-700 text-[9px] font-extrabold">HABIS</span>` : ''}
                    </div>
                    <div class="text-sm font-bold mt-0.5">${m.name}</div>
                    <div class="text-[11px] text-slate-500 line-clamp-2">${m.desc}</div>
                    <div class="flex items-center justify-between mt-1.5">
                      <div class="flex items-center gap-2">
                        <span class="text-xs font-extrabold text-[#FF5A1F]">${fmtRp(m.price)}</span>
                        ${m.originalPrice > m.price ? `<span class="text-[10px] line-through text-slate-400">${fmtRp(m.originalPrice)}</span>` : ''}
                        <span class="text-[10px] text-slate-500">👍 ${likes}</span>
                      </div>
                      <button data-action="open-menu-modal" data-outlet="${outlet.id}" data-menu="${m.id}" ${!avail ? 'disabled' : ''}
                        class="px-3 py-1 rounded-xl text-xs font-bold ${avail ? 'bg-[#FF5A1F] text-white hover:bg-orange-600' : 'bg-slate-200 text-slate-400 cursor-not-allowed'}">
                        ${avail ? '+ Tambah' : 'Habis'}
                      </button>
                    </div>
                  </div>
                </div>
              `;
            }).join('')}
          </div>

          <!-- Ulasan Pelanggan -->
          <div class="pt-2">
            <h3 class="text-sm font-extrabold mb-2">Ulasan Pelanggan (${reviews.length})</h3>
            ${reviews.length === 0 ? `
              <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 text-xs text-slate-500 text-center">Belum ada ulasan tertulis untuk cabang ini.</div>
            ` : `
              <div class="space-y-2">
                ${reviews.map(r => `
                  <div class="p-3 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
                    <div class="flex items-center justify-between text-xs">
                      <span class="font-bold">${r.user_name}</span>
                      <span class="text-amber-500 font-bold">⭐ ${r.rating_toko}/5</span>
                    </div>
                    <p class="text-xs text-slate-600 dark:text-slate-300 mt-1">${r.komentar || 'Mantap!'}</p>
                    ${r.foto_data_url ? `<img src="${r.foto_data_url}" alt="Foto ulasan" class="mt-2 w-24 h-24 object-cover rounded-xl border"/>` : ''}
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        ${cartCount > 0 ? `
          <div class="fixed bottom-16 left-1/2 -translate-x-1/2 w-full max-w-md px-4 z-30">
            <button data-action="open-checkout" class="w-full p-3.5 rounded-2xl bg-[#FF5A1F] text-white shadow-lg flex items-center justify-between font-bold text-xs hover:bg-orange-600 transition">
              <span>${cartCount} item di keranjang</span>
              <span class="flex items-center gap-1.5">${fmtRp(cartTotal)} • Checkout <i data-lucide="arrow-right" class="w-4 h-4"></i></span>
            </button>
          </div>
        ` : ''}
      </div>
    `;
  }

  function renderOrders(app) {
    const { user, state } = app;
    if (!user) return renderAuthPrompt();
    const db = global.PesaninDB.getState();
    const myOrders = db.orders.filter(o => o.user_id === user.id);

    if (state.activeOrderId) {
      const order = myOrders.find(o => o.id === state.activeOrderId);
      if (order) return renderOrderTracking(app, order);
    }

    return `
      <div class="p-4 space-y-3 pb-8">
        <h1 class="text-lg font-extrabold">Pesanan Saya</h1>
        ${myOrders.length === 0 ? `
          <div class="p-8 text-center rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div class="text-3xl mb-2">🛍️</div>
            <div class="text-sm font-bold">Belum ada pesanan</div>
            <div class="text-xs text-slate-500 mt-1">Yuk pesan makanan favoritmu atau coba Mode Demo!</div>
            <button data-action="nav" data-tab="beranda" class="mt-3 px-4 py-2 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold">Jelajah Outlet</button>
          </div>
        ` : myOrders.map(o => `
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm space-y-2">
            <div class="flex items-center justify-between">
              <div class="text-xs font-extrabold truncate">${o.outlet_name}</div>
              <span class="px-2 py-0.5 rounded-full text-[10px] font-bold ${
                o.status === 'dibatalkan' ? 'bg-red-50 text-red-600' :
                (o.status === 'tiba' || o.status === 'siap_diambil') ? 'bg-emerald-50 text-emerald-600' : 'bg-orange-50 text-[#FF5A1F]'
              }">${o.status.replace(/_/g, ' ').toUpperCase()}</span>
            </div>
            <div class="text-[11px] text-slate-500">${o.items.map(i => `${i.qty}x ${i.name}`).join(', ')}</div>
            <div class="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-700">
              <span class="text-xs font-extrabold">${fmtRp(o.total)}</span>
              <div class="flex gap-1.5">
                <button data-action="reorder" data-id="${o.id}" class="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-[11px] font-bold">Pesan Lagi</button>
                <button data-action="track-order" data-id="${o.id}" class="px-2.5 py-1 rounded-lg bg-[#FF5A1F] text-white text-[11px] font-bold">Detail / Lacak</button>
              </div>
            </div>
          </div>
        `).join('')}
      </div>
    `;
  }

  function renderOrderTracking(app, order) {
    const db = global.PesaninDB.getState();
    const hasReview = db.reviews.some(r => r.order_id === order.id);
    const hasComplaint = db.complaints.some(c => c.order_id === order.id);
    const steps = order.ambil_sendiri
      ? ['diterima', 'dimasak', 'siap_diambil']
      : ['diterima', 'dimasak', 'driver_ke_toko', 'mengantar', 'tiba'];
    const labels = {
      diterima: 'Diterima',
      dimasak: 'Dimasak',
      driver_ke_toko: 'Driver ke Toko',
      mengantar: 'Mengantar',
      tiba: 'Tiba',
      siap_diambil: 'Siap Diambil'
    };
    const currIdx = steps.indexOf(order.status);
    const canCancel = !order.refunded && (order.status === 'diterima' || order.status === 'dimasak' || order.status === 'driver_ke_toko');
    const isFinished = order.status === 'tiba' || order.status === 'siap_diambil';
    const chatActive = !order.ambil_sendiri && order.driver && currIdx >= 2 && order.status !== 'dibatalkan';
    const chats = db.chats[order.id] || [];

    return `
      <div class="p-4 space-y-4 pb-10">
        <div class="flex items-center justify-between">
          <button data-action="close-track" class="flex items-center gap-1 text-xs font-bold text-slate-600 dark:text-slate-300"><i data-lucide="arrow-left" class="w-4 h-4"></i> Kembali</button>
          <span class="text-xs font-extrabold">#${order.id.slice(-6).toUpperCase()}</span>
        </div>

        <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm space-y-3">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-sm font-extrabold">${order.outlet_name}</div>
              <div class="text-[11px] text-slate-500">${order.ambil_sendiri ? 'Ambil Sendiri' : 'Diantar'} • ${order.metode.toUpperCase()}${order.jadwal ? ` • Terjadwal ${new Date(order.jadwal).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}` : ''}</div>
            </div>
            <span class="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-orange-50 text-[#FF5A1F]">${labels[order.status] || order.status}</span>
          </div>

          <!-- Progress Steps -->
          <div class="flex items-center justify-between gap-1 pt-1">
            ${steps.map((s, idx) => `
              <div class="flex-1 text-center">
                <div class="h-1.5 rounded-full ${order.status === 'dibatalkan' ? 'bg-red-200' : idx <= currIdx ? 'bg-[#FF5A1F]' : 'bg-slate-200 dark:bg-slate-700'}"></div>
                <div class="text-[9px] mt-1 font-semibold ${idx <= currIdx ? 'text-[#FF5A1F]' : 'text-slate-400'}">${labels[s]}</div>
              </div>
            `).join('')}
          </div>

          <!-- Speed Simulation Controls -->
          ${!isFinished && order.status !== 'dibatalkan' ? `
            <div class="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700">
              <span class="text-[11px] font-semibold text-slate-500">Percepat Simulasi:</span>
              <div class="flex gap-1">
                ${[1, 5, 10, 30].map(sp => `
                  <button data-action="set-sim-speed" data-speed="${sp}" class="px-2 py-0.5 rounded-lg text-[11px] font-bold ${db.simSpeed === sp ? 'bg-[#FF5A1F] text-white' : 'bg-slate-100 dark:bg-slate-700'}">x${sp}</button>
                `).join('')}
              </div>
            </div>
          ` : ''}
        </div>

        ${!order.ambil_sendiri ? `
          <div id="track-route-map" class="w-full h-44 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-700"></div>
        ` : ''}

        ${order.driver ? `
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-3">
            <div class="flex items-center justify-between gap-2">
              <div class="flex items-center gap-2.5">
                ${global.PesaninDrivers.renderDriverAvatar(order.driver, 'w-11 h-11')}
                <div>
                  <div class="text-xs font-extrabold">${order.driver.name} <span class="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-700">${order.driver.personality}</span></div>
                  <div class="text-[11px] text-slate-500">⭐ ${order.driver.rating} (${order.driver.deliveries} antar) • ${order.driver.bike}</div>
                  <div class="text-[11px] font-bold text-[#FF5A1F]">${order.driver.plate}</div>
                </div>
              </div>
              <div class="flex gap-1.5">
                <button data-action="open-call-sim" data-id="${order.id}" ${!chatActive ? 'disabled' : ''} class="w-8 h-8 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center disabled:opacity-40" title="Telepon Simulasi">
                  <i data-lucide="phone" class="w-4 h-4"></i>
                </button>
              </div>
            </div>

            <!-- Chat Driver -->
            <div class="border-t border-slate-100 dark:border-slate-700 pt-2">
              <div class="text-[11px] font-bold mb-1.5 flex items-center justify-between">
                <span>Chat Driver</span>
                ${!chatActive ? `<span class="text-[10px] text-slate-400">Aktif setelah driver ditugaskan</span>` : ''}
              </div>
              <div class="max-h-40 overflow-y-auto space-y-1.5 bg-slate-50 dark:bg-slate-900/60 p-2 rounded-xl text-xs">
                ${chats.length === 0 ? `<div class="text-slate-400 text-[11px] text-center py-2">Belum ada pesan.</div>` : chats.map(c => `
                  <div class="flex ${c.from === 'user' ? 'justify-end' : 'justify-start'}">
                    <div class="max-w-[80%] px-2.5 py-1.5 rounded-xl ${c.from === 'user' ? 'bg-[#FF5A1F] text-white' : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700'}">${c.text}</div>
                  </div>
                `).join('')}
                ${app.state.driverTyping ? `<div class="text-[10px] italic text-slate-400">Driver sedang mengetik...</div>` : ''}
              </div>
              ${chatActive ? `
                <div class="flex gap-1 mt-1.5 overflow-x-auto no-scrollbar">
                  ${['Posisi dimana pak?', 'Titip ke satpam ya', 'Patokan pagar hitam', 'Terima kasih pak!'].map(qr => `
                    <button data-action="quick-chat" data-id="${order.id}" data-text="${qr}" class="shrink-0 px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-700 text-[10px] font-semibold">${qr}</button>
                  `).join('')}
                </div>
                <form data-action="send-chat" data-id="${order.id}" class="flex gap-1.5 mt-1.5">
                  <input name="msg" type="text" placeholder="Tulis pesan ke driver..." class="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 outline-none" />
                  <button type="submit" class="px-3 py-1.5 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold">Kirim</button>
                </form>
              ` : ''}
            </div>
          </div>
        ` : ''}

        <!-- Actions & Receipt -->
        <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2 text-xs">
          <div class="font-bold">Rincian Pembayaran</div>
          ${order.items.map(i => `<div class="flex justify-between"><span>${i.qty}x ${i.name}</span><span>${fmtRp(i.price * i.qty)}</span></div>`).join('')}
          <div class="flex justify-between text-slate-500"><span>Ongkir</span><span>${fmtRp(order.ongkir)}</span></div>
          ${order.diskon > 0 ? `<div class="flex justify-between text-emerald-600"><span>Diskon (${order.voucher})</span><span>-${fmtRp(order.diskon)}</span></div>` : ''}
          ${order.koin_dipakai > 0 ? `<div class="flex justify-between text-amber-600"><span>Koin Dipakai</span><span>-${fmtRp(order.koin_dipakai)}</span></div>` : ''}
          <div class="flex justify-between font-extrabold pt-1.5 border-t border-slate-100 dark:border-slate-700"><span>Total</span><span>${fmtRp(order.total)}</span></div>

          <div class="flex flex-wrap gap-2 pt-2">
            <button data-action="copy-receipt" data-id="${order.id}" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 font-bold">Salin Struk</button>
            ${canCancel ? `<button data-action="cancel-order" data-id="${order.id}" class="px-3 py-1.5 rounded-xl bg-red-50 text-red-600 font-bold">Batalkan & Refund</button>` : ''}
            ${isFinished && !hasReview ? `<button data-action="open-review-modal" data-id="${order.id}" class="px-3 py-1.5 rounded-xl bg-[#FF5A1F] text-white font-bold">Beri Ulasan & Tip</button>` : ''}
            ${isFinished && !hasComplaint ? `<button data-action="open-complaint-modal" data-id="${order.id}" class="px-3 py-1.5 rounded-xl bg-amber-50 text-amber-700 font-bold">Laporkan Masalah</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  function renderVouchersPage(app) {
    const { user } = app;
    const db = global.PesaninDB.getState();
    const hasPlus = user && global.PesaninDB.hasActivePlus(user.profile);

    return `
      <div class="p-4 space-y-4 pb-8">
        <h1 class="text-lg font-extrabold">Voucher & PESANIN Plus</h1>

        <!-- PESANIN Plus -->
        <div class="p-4 rounded-2xl bg-gradient-to-br from-amber-500 to-[#FF5A1F] text-white shadow">
          <div class="flex items-center justify-between">
            <div>
              <div class="text-[10px] font-bold uppercase tracking-wider">Keanggotaan</div>
              <div class="text-base font-extrabold">PESANIN Plus</div>
            </div>
            <span class="px-2.5 py-1 rounded-full bg-white/20 text-xs font-extrabold">${hasPlus ? 'AKTIF' : 'Rp29.000/bln'}</span>
          </div>
          <p class="text-xs opacity-95 mt-1.5">Gratis ongkir minimal belanja Rp40.000 + ekstra 5% koin di setiap pesanan selesai!</p>
          <button data-action="subscribe-plus" class="mt-3 px-4 py-2 rounded-xl bg-white text-[#FF5A1F] text-xs font-extrabold">
            ${hasPlus ? 'Perpanjang 30 Hari (Rp29.000)' : 'Langganan Sekarang (Rp29.000)'}
          </button>
        </div>

        <!-- Kode Ajak Teman -->
        ${user ? `
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
            <div class="text-xs font-extrabold">Kode Ajak Teman (+100 Koin)</div>
            <div class="text-[11px] text-slate-500">Kode milikmu: <span class="font-extrabold text-[#FF5A1F]">${user.profile.kode_ajak}</span></div>
            <form data-action="redeem-referral" class="flex gap-2">
              <input name="code" type="text" placeholder="Masukkan kode ajak teman..." ${user.profile.kode_dipakai ? 'disabled' : ''}
                value="${user.profile.kode_dipakai || ''}"
                class="flex-1 px-3 py-1.5 text-xs rounded-xl bg-slate-100 dark:bg-slate-700 outline-none uppercase" />
              <button type="submit" ${user.profile.kode_dipakai ? 'disabled' : ''} class="px-3 py-1.5 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold disabled:opacity-50">
                ${user.profile.kode_dipakai ? 'Dipakai' : 'Klaim'}
              </button>
            </form>
          </div>
        ` : ''}

        <!-- Voucher List -->
        <div class="space-y-2.5">
          ${global.PesaninVouchers.VOUCHERS.map(v => {
            const active = db.voucher_settings[v.code] !== false;
            return `
              <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 flex items-center justify-between gap-3 ${!active ? 'opacity-50' : ''}">
                <div>
                  <div class="flex items-center gap-2">
                    <span class="px-2 py-0.5 rounded-lg bg-orange-50 dark:bg-orange-950 text-[#FF5A1F] text-xs font-extrabold">${v.code}</span>
                    <span class="text-[10px] text-slate-400">s.d. ${v.expiry}</span>
                  </div>
                  <div class="text-xs font-bold mt-1">${v.title}</div>
                  <div class="text-[11px] text-slate-500">${v.desc}</div>
                </div>
                <button data-action="copy-voucher" data-code="${v.code}" class="shrink-0 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Salin</button>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;
  }

  function renderAccountPage(app) {
    const { user } = app;
    if (!user) return renderAuthPrompt();
    const db = global.PesaninDB.getState();
    const favCount = db.favorites.filter(f => f.user_id === user.id).length;

    return `
      <div class="p-4 space-y-4 pb-8">
        <div class="p-4 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 shadow-sm flex items-center justify-between">
          <div>
            <div class="text-base font-extrabold">${user.profile.name}</div>
            <div class="text-xs text-slate-500">${user.profile.email}</div>
            <div class="flex gap-1 mt-1.5 flex-wrap">
              ${user.roles.map(r => `<span class="px-2 py-0.5 rounded-full bg-orange-50 text-[#FF5A1F] text-[10px] font-bold uppercase">${r}</span>`).join('')}
            </div>
          </div>
          <button data-action="signout" class="px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">Keluar</button>
        </div>

        <!-- Saldo & Koin -->
        <div class="grid grid-cols-2 gap-2.5">
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div class="text-[11px] text-slate-500">Saldo Virtual</div>
            <div class="text-base font-extrabold text-[#FF5A1F] mt-0.5">${fmtRp(user.profile.saldo)}</div>
            <button data-action="open-topup" class="mt-2 w-full py-1 rounded-lg bg-orange-50 dark:bg-orange-950/60 text-[#FF5A1F] text-[11px] font-bold">+ Top Up</button>
          </div>
          <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700">
            <div class="text-[11px] text-slate-500">Koin PESANIN</div>
            <div class="text-base font-extrabold text-amber-500 mt-0.5">🪙 ${user.profile.koin}</div>
            <div class="text-[10px] text-slate-400 mt-2">1 koin = Rp1 di keranjang</div>
          </div>
        </div>

        <!-- Menu Akun -->
        <div class="rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-700">
          <button data-action="open-address-modal" class="w-full p-3.5 text-left text-xs font-bold flex items-center justify-between">
            <span>📍 Alamat Tersimpan</span><i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
          </button>
          <button data-action="open-favorites-modal" class="w-full p-3.5 text-left text-xs font-bold flex items-center justify-between">
            <span>❤️ Outlet Favorit (${favCount})</span><i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
          </button>
          <button data-action="open-faq-modal" class="w-full p-3.5 text-left text-xs font-bold flex items-center justify-between">
            <span>❓ Pusat Bantuan (FAQ)</span><i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
          </button>
          <button data-action="enable-browser-notif" class="w-full p-3.5 text-left text-xs font-bold flex items-center justify-between">
            <span>🔔 Aktifkan Notifikasi Browser</span><i data-lucide="chevron-right" class="w-4 h-4 text-slate-400"></i>
          </button>
        </div>

        <!-- Mode Peran Lain -->
        <div class="p-3.5 rounded-2xl bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 space-y-2">
          <div class="text-xs font-extrabold">Beralih Mode Peran (Simulasi)</div>
          <div class="grid grid-cols-2 gap-2">
            <button data-action="demo-login" data-role="pembeli" class="py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">🛒 Pembeli</button>
            <button data-action="demo-login" data-role="toko" class="py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">🏪 Dashboard Toko</button>
            <button data-action="demo-login" data-role="driver" class="py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">🛵 Mode Driver</button>
            <button data-action="demo-login" data-role="admin" class="py-2 rounded-xl bg-slate-100 dark:bg-slate-700 text-xs font-bold">🛡️ Admin</button>
          </div>
        </div>

        <button data-action="reset-simulation" class="w-full py-2.5 rounded-2xl bg-red-50 dark:bg-red-950/40 text-red-600 text-xs font-extrabold">
          Reset Semua Data Simulasi
        </button>
      </div>
    `;
  }

  function renderAuthPrompt() {
    return `
      <div class="p-6 text-center space-y-3">
        <div class="text-3xl">🔐</div>
        <div class="text-sm font-extrabold">Masuk ke PESANIN</div>
        <div class="text-xs text-slate-500">Daftar atau masuk instan dengan akun demo untuk mulai memesan.</div>
        <button data-action="open-auth" class="px-5 py-2.5 rounded-xl bg-[#FF5A1F] text-white text-xs font-bold">Buka Halaman Login</button>
      </div>
    `;
  }

  global.PesaninBuyer = {
    renderHome,
    renderOutletDetail,
    renderOrders,
    renderVouchersPage,
    renderAccountPage
  };
})(window);
