# Pesanin v1.0.0

Simulator pesan makanan online (mirip alur ShopeeFood, tapi pesanannya tidak benar-benar dikirim).
Semua restoran, driver, saldo, dan pesanan bersifat fiktif. Data tersimpan di perangkat (localStorage).

## Fitur
- Beranda: cari restoran/menu, filter kategori, voucher promo
- Menu restoran, keranjang, catatan, voucher (HALU10, GRATISONGKIR, PESANIN5)
- Pembayaran simulasi: PesaninPay (saldo halu + isi saldo), tunai, transfer virtual
- Lacak pesanan: 4 tahap + peta simulasi + driver + chat driver (balasan otomatis)
- Batalkan pesanan (saat menunggu restoran), rating, pesan lagi
- Profil: nama, alamat, kecepatan simulasi, reset data
- PWA: manifest, service worker, ikon, bisa dipasang dan jalan offline

## Menjalankan
Buka index.html lewat server statis (mis. `npx serve .` atau `python3 -m http.server`).
Service worker hanya aktif di http/https.

## Publish
Upload isi folder ini ke Vercel / Netlify / Cloudflare Pages / GitHub Pages. Tidak ada backend dan tidak ada environment variable.

## Jadi APK
index.html ada di root ZIP, jadi bisa langsung dipakai ZIP2APK. Nama aplikasi: Pesanin.

## Struktur
index.html, manifest.json, sw.js, css/style.css, js/data.js (data restoran), js/app.js, icons/
