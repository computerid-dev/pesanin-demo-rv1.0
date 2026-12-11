# PESANIN (versi customer, sudah dirapikan)

Dasar: kode `pesanin_app.zip` buatan customer. Ditambahkan: `index.html` (titik masuk), manifest, service worker, ikon.

- Peran: pembeli, toko, driver, admin (tombol "Coba ..." di layar login)
- Data: simulasi di localStorage (src/lib/db.js). Folder `supabase/` adalah skema untuk backend sungguhan, BELUM tersambung ke kode.
- Butuh internet untuk Tailwind CDN dan Leaflet (peta punya fallback SVG).

Jalankan: `python3 -m http.server` lalu buka http://localhost:8000
Publish: upload folder ini ke Vercel / Netlify / Cloudflare Pages (tanpa build).
