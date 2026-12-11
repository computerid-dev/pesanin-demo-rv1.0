// Fictional Driver Generator, City Plates, Personality Messages & Keyword Chat
(function(global) {
  const DRIVER_NAMES = [
    'Bagus Pratama', 'Rizky Ramadhan', 'Dedi Kurniawan', 'Fajar Nugroho',
    'Hendra Wijaya', 'Andi Saputra', 'Budi Santoso', 'Ilham Maulana',
    'Wahyu Hidayat', 'Yoga Permana', 'Agus Setiawan', 'Reza Pahlevi'
  ];
  const PERSONALITIES = ['Ramah', 'Cepat', 'Humoris', 'Sabar', 'Santai', 'Teliti'];
  const BIKES = [
    'Honda Vario 160 Hitam', 'Yamaha NMAX Abu-abu', 'Honda Beat Putih',
    'Honda PCX Merah Marun', 'Yamaha Aerox Biru', 'Honda Scoopy Krem'
  ];
  const CITY_PLATES = {
    'Cirebon': 'E', 'Kuningan': 'E', 'Majalengka': 'E', 'Indramayu': 'E',
    'Jakarta': 'B', 'Bandung': 'D', 'Semarang': 'H',
    'Yogyakarta': 'AB', 'Surabaya': 'L', 'Pekalongan': 'G', 'Batang': 'G'
  };

  function generateDriver(city, seedNum) {
    const idx = Math.abs(seedNum || 7) % DRIVER_NAMES.length;
    const pIdx = Math.abs((seedNum || 7) * 3) % PERSONALITIES.length;
    const bIdx = Math.abs((seedNum || 7) * 5) % BIKES.length;
    const prefix = CITY_PLATES[city] || 'E';
    const num = 1000 + ((seedNum * 317) % 8999);
    const suffix = ['AB', 'CD', 'EF', 'XY', 'JK', 'MN'][seedNum % 6];
    const colors = ['#FF5A1F', '#0EA5E9', '#10B981', '#8B5CF6', '#EC4899', '#F59E0B'];

    return {
      id: 'drv-' + seedNum,
      name: DRIVER_NAMES[idx],
      personality: PERSONALITIES[pIdx],
      rating: +(4.7 + ((seedNum % 4) * 0.1)).toFixed(1),
      deliveries: 420 + (seedNum * 37) % 2400,
      bike: BIKES[bIdx],
      plate: `${prefix} ${num} ${suffix}`,
      avatarColor: colors[idx % colors.length]
    };
  }

  function renderDriverAvatar(driver, sizeCls) {
    const cls = sizeCls || 'w-11 h-11';
    const bg = driver?.avatarColor || '#FF5A1F';
    const initials = (driver?.name || 'DR').split(' ').map(w => w[0]).slice(0, 2).join('');
    return `
      <svg viewBox="0 0 64 64" class="${cls} rounded-full shrink-0">
        <circle cx="32" cy="32" r="32" fill="${bg}"/>
        <path d="M16 28 Q16 12 32 12 Q48 12 48 28 Z" fill="#1F2937"/>
        <rect x="20" y="21" width="24" height="7" rx="3" fill="#38BDF8" fill-opacity="0.85"/>
        <circle cx="32" cy="36" r="11" fill="#FDBA74"/>
        <circle cx="28" cy="35" r="1.5" fill="#1F2937"/>
        <circle cx="36" cy="35" r="1.5" fill="#1F2937"/>
        <path d="M28 40 Q32 43 36 40" stroke="#9A3412" stroke-width="1.8" fill="none" stroke-linecap="round"/>
        <text x="32" y="57" text-anchor="middle" font-size="9" font-weight="800" fill="#FFFFFF" font-family="Inter,sans-serif">${initials}</text>
      </svg>
    `;
  }

  function getStageMessage(driver, stage) {
    const p = driver?.personality || 'Ramah';
    const map = {
      driver_ke_toko: {
        Ramah: `Halo Kak! Saya ${driver.name}, lagi meluncur ke resto ya. Mohon ditunggu 😊`,
        Cepat: `Siap Kak! OTW ngebut ke resto sekarang, gas!`,
        Humoris: `Permisi Kak, abang ganteng ${driver.plate} lagi jemput makananmu dulu ya 😄`,
        Sabar: `Selamat siang Kak, saya menuju resto. Tenang, pesanan pasti saya jaga rapi.`,
        Santai: `Oke Kak, santai ya saya lagi jalan ke lokasi resto.`,
        Teliti: `Halo Kak, saya menuju resto dan akan cek kelengkapan item sebelum berangkat.`
      },
      mengantar: {
        Ramah: `Pesanan sudah di tangan ya Kak! Saya meluncur ke alamat Kakak sekarang 🛵`,
        Cepat: `Makanan aman! Sudah jalan ke lokasi Kakak, sebentar lagi sampai!`,
        Humoris: `Misi selesai di resto! Makananmu lagi naik motor bareng saya nih 🚀`,
        Sabar: `Pesanan sudah lengkap dan aman di box. Saya antar pelan-pelan biar tetap rapi.`,
        Santai: `Sip, sudah diambil. Lagi di jalan ke tempat Kakak nih.`,
        Teliti: `Sudah saya cek sesuai struk dan kemasan rapat. OTW ke titik antar.`
      },
      tiba: {
        Ramah: `Saya sudah sampai di depan ya Kak! Terima kasih sudah memesan di PESANIN 🙏`,
        Cepat: `Sudah di depan titik antar Kak! Silakan diambil ya.`,
        Humoris: `Ting tong! Paket kebahagiaan sudah mendarat di depan pintu Kakak 🎉`,
        Sabar: `Saya sudah tiba di lokasi. Tidak perlu buru-buru Kak, saya tunggu di depan.`,
        Santai: `Udah nyampe depan nih Kak, santai aja keluarnya.`,
        Teliti: `Sudah tiba di titik pin alamat. Pesanan lengkap dan hangat, silakan diterima Kak.`
      }
    };
    return (map[stage] && map[stage][p]) || null;
  }

  function replyToUser(driver, text) {
    const t = (text || '').toLowerCase();
    const p = driver?.personality || 'Ramah';
    if (t.includes('posisi') || t.includes('dimana') || t.includes('mana')) {
      return p === 'Humoris'
        ? `Masih di jalan raya Kak, lagi menghindari lampu merah biar cepet ketemu makananmu 😄`
        : `Posisi saya sudah dekat kok Kak, sekitar beberapa menit lagi sampai titik antar.`;
    }
    if (t.includes('satpam') || t.includes('titip') || t.includes('pos')) {
      return `Siap Kak, nanti saya titipkan ke satpam/resepsionis dan kirim kabar lagi ya 👍`;
    }
    if (t.includes('patokan') || t.includes('pagar') || t.includes('rumah') || t.includes('kost')) {
      return `Noted Kak! Patokannya sudah saya catat, nanti saya hubungi kalau sudah di depan.`;
    }
    if (t.includes('terima kasih') || t.includes('makasih') || t.includes('thanks')) {
      return `Sama-sama Kak! Selamat menikmati makanannya, jangan lupa bintang 5 ya 😊`;
    }
    return `Siap Kak, pesan diterima! (${driver.name} - ${driver.plate})`;
  }

  global.PesaninDrivers = {
    generateDriver,
    renderDriverAvatar,
    getStageMessage,
    replyToUser
  };
})(window);
