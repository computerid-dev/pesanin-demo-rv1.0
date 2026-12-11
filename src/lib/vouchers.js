// Vouchers, Delivery Fee, ETA & Best-Voucher Engine
(function(global) {
  const VOUCHERS = [
    {
      code: 'GRATISONGKIR',
      title: 'Gratis Ongkir s.d. Rp15.000',
      desc: 'Minimum belanja Rp30.000 untuk layanan pesan antar.',
      expiry: '31 Des 2026',
      minSubtotal: 30000,
      type: 'shipping',
      maxDiscount: 15000
    },
    {
      code: 'DISKON50',
      title: 'Diskon 50% Pengguna Baru',
      desc: 'Diskon 50% maks. Rp20.000 khusus pesanan pertama.',
      expiry: '31 Des 2026',
      minSubtotal: 0,
      type: 'percent',
      pct: 0.5,
      maxDiscount: 20000,
      firstOrderOnly: true
    },
    {
      code: 'HEMAT10K',
      title: 'Potongan Langsung Rp10.000',
      desc: 'Berlaku untuk total belanja minimal Rp50.000.',
      expiry: '31 Des 2026',
      minSubtotal: 50000,
      type: 'flat',
      amount: 10000
    },
    {
      code: 'KOPIBARENG',
      title: 'Ngopi Hemat 30%',
      desc: 'Diskon 30% maks. Rp18.000 khusus kategori Kopi.',
      expiry: '31 Des 2026',
      minSubtotal: 15000,
      type: 'percent',
      pct: 0.3,
      maxDiscount: 18000,
      category: 'Kopi'
    },
    {
      code: 'BOBAHAPPY',
      title: 'Boba & Minuman 20%',
      desc: 'Diskon 20% maks. Rp15.000 khusus kategori Minuman.',
      expiry: '31 Des 2026',
      minSubtotal: 15000,
      type: 'percent',
      pct: 0.2,
      maxDiscount: 15000,
      category: 'Minuman'
    },
    {
      code: 'WEEKEND25',
      title: 'Serbu Akhir Pekan 25%',
      desc: 'Diskon 25% maks. Rp22.000 khusus hari Sabtu & Minggu.',
      expiry: 'Setiap Sabtu - Minggu',
      minSubtotal: 25000,
      type: 'percent',
      pct: 0.25,
      maxDiscount: 22000,
      weekendOnly: true
    },
    {
      code: 'MAHASISWA15',
      title: 'Promo Mahasiswa 15%',
      desc: 'Diskon 15% maks. Rp15.000 semua kategori.',
      expiry: '31 Des 2026',
      minSubtotal: 20000,
      type: 'percent',
      pct: 0.15,
      maxDiscount: 15000
    }
  ];

  function calcShipping(distanceKm, ambilSendiri, subtotal, hasPlus) {
    if (ambilSendiri) return { ongkir: 0, plusFree: false, blocked: false };
    if (distanceKm > 20) return { ongkir: 0, plusFree: false, blocked: true };
    const raw = Math.round((3000 + distanceKm * 2500) / 500) * 500;
    if (hasPlus && subtotal >= 40000) {
      return { ongkir: 0, rawOngkir: raw, plusFree: true, blocked: false };
    }
    return { ongkir: raw, rawOngkir: raw, plusFree: false, blocked: false };
  }

  function calcEtaRange(cookMinutes, distanceKm, ambilSendiri) {
    if (ambilSendiri) {
      return `${cookMinutes}-${cookMinutes + 5} mnt`;
    }
    const travelMin = Math.round((distanceKm / 25) * 60);
    const base = cookMinutes + travelMin;
    return `${base}-${base + 8} mnt`;
  }

  function evaluateVoucher(code, ctx) {
    const clean = (code || '').trim().toUpperCase();
    const v = VOUCHERS.find(x => x.code === clean);
    if (!v) return { valid: false, discount: 0, reason: 'Kode voucher tidak ditemukan.' };
    if (ctx.disabledVouchers && ctx.disabledVouchers[clean] === false) {
      return { valid: false, discount: 0, reason: 'Voucher sedang dinonaktifkan oleh Admin.' };
    }
    if (ctx.subtotal < v.minSubtotal) {
      return { valid: false, discount: 0, reason: `Minimal belanja Rp${v.minSubtotal.toLocaleString('id-ID')}.` };
    }
    if (v.firstOrderOnly && ctx.orderCount > 0) {
      return { valid: false, discount: 0, reason: 'Hanya berlaku untuk pesanan pertama.' };
    }
    if (v.category && ctx.outletCategory !== v.category) {
      return { valid: false, discount: 0, reason: `Khusus outlet kategori ${v.category}.` };
    }
    if (v.weekendOnly) {
      const day = new Date().getDay();
      if (day !== 0 && day !== 6) {
        return { valid: false, discount: 0, reason: 'Hanya berlaku pada hari Sabtu & Minggu.' };
      }
    }
    if (v.type === 'shipping') {
      if (ctx.ambilSendiri) return { valid: false, discount: 0, reason: 'Tidak berlaku untuk Ambil Sendiri.' };
      if (ctx.ongkir <= 0) return { valid: false, discount: 0, reason: 'Ongkir sudah Rp0 (PESANIN Plus).' };
      return { valid: true, discount: Math.min(ctx.ongkir, v.maxDiscount), voucher: v };
    }
    if (v.type === 'flat') {
      return { valid: true, discount: Math.min(ctx.subtotal, v.amount), voucher: v };
    }
    if (v.type === 'percent') {
      const d = Math.min(Math.round(ctx.subtotal * v.pct), v.maxDiscount);
      return { valid: true, discount: d, voucher: v };
    }
    return { valid: false, discount: 0, reason: 'Voucher tidak dapat digunakan.' };
  }

  function findBestVoucher(ctx) {
    let best = null;
    VOUCHERS.forEach(v => {
      const res = evaluateVoucher(v.code, ctx);
      if (res.valid && (!best || res.discount > best.discount)) {
        best = res;
      }
    });
    return best;
  }

  global.PesaninVouchers = {
    VOUCHERS,
    calcShipping,
    calcEtaRange,
    evaluateVoucher,
    findBestVoucher
  };
})(window);
