/* Data restoran dan menu (fiktif, hanya untuk simulasi) */
window.PESANIN_DATA = {
  categories: ["Semua", "Ayam", "Nasi", "Mie", "Minuman", "Snack"],
  restos: [
    { id: "r1", name: "Ayam Geprek Bu Tini", cat: "Ayam", rating: 4.8, dist: 1.2, eta: 20, color: "#FF6B6B",
      menu: [
        { id: "m1", name: "Geprek Original", desc: "Ayam crispy sambal bawang level 1-5", price: 18000 },
        { id: "m2", name: "Geprek Keju Mozarella", desc: "Ayam geprek dengan keju lumer", price: 24000 },
        { id: "m3", name: "Nasi Putih", desc: "Nasi hangat porsi biasa", price: 4000 },
        { id: "m4", name: "Es Teh Manis", desc: "Teh dingin segar", price: 5000 }
      ] },
    { id: "r2", name: "Nasi Goreng Gila Mas Jo", cat: "Nasi", rating: 4.6, dist: 2.4, eta: 28, color: "#FFD93D",
      menu: [
        { id: "m1", name: "Nasgor Gila", desc: "Nasi goreng sosis, bakso, telur, ayam", price: 20000 },
        { id: "m2", name: "Nasgor Kambing", desc: "Bumbu kambing khas, pedas gurih", price: 25000 },
        { id: "m3", name: "Telur Ceplok", desc: "Tambahan telur ceplok", price: 4000 },
        { id: "m4", name: "Jeruk Hangat", desc: "Jeruk peras hangat", price: 6000 }
      ] },
    { id: "r3", name: "Mie Setan Kang Dedi", cat: "Mie", rating: 4.7, dist: 0.9, eta: 15, color: "#4D96FF",
      menu: [
        { id: "m1", name: "Mie Setan Level 3", desc: "Mie pedas, topping ayam cincang", price: 15000 },
        { id: "m2", name: "Mie Setan Level 5", desc: "Khusus yang kuat pedas", price: 17000 },
        { id: "m3", name: "Pangsit Goreng (5 pcs)", desc: "Renyah, cocok teman mie", price: 8000 },
        { id: "m4", name: "Es Jeruk", desc: "Segar, penetralisir pedas", price: 6000 }
      ] },
    { id: "r4", name: "Kopi Senja Corner", cat: "Minuman", rating: 4.5, dist: 3.1, eta: 25, color: "#6BCB77",
      menu: [
        { id: "m1", name: "Kopi Susu Gula Aren", desc: "Best seller, manis pas", price: 18000 },
        { id: "m2", name: "Matcha Latte", desc: "Matcha creamy dingin", price: 22000 },
        { id: "m3", name: "Americano", desc: "Espresso + air, tanpa gula", price: 16000 },
        { id: "m4", name: "Roti Bakar Cokelat", desc: "Roti tebal cokelat meleleh", price: 14000 }
      ] },
    { id: "r5", name: "Seblak Mpok Neneng", cat: "Snack", rating: 4.4, dist: 1.8, eta: 22, color: "#FF9F45",
      menu: [
        { id: "m1", name: "Seblak Komplit", desc: "Kerupuk, makaroni, bakso, sosis, telur", price: 16000 },
        { id: "m2", name: "Seblak Ceker", desc: "Ceker empuk bumbu kencur", price: 18000 },
        { id: "m3", name: "Cilok Goreng", desc: "Cilok goreng bumbu kacang", price: 10000 },
        { id: "m4", name: "Es Cincau", desc: "Cincau hitam gula merah", price: 7000 }
      ] },
    { id: "r6", name: "Bakmi Ayam Pak Haji", cat: "Mie", rating: 4.9, dist: 4.0, eta: 35, color: "#B983FF",
      menu: [
        { id: "m1", name: "Bakmi Ayam Jamur", desc: "Mie kenyal, ayam jamur gurih", price: 21000 },
        { id: "m2", name: "Bakmi Pangsit Rebus", desc: "Dengan 3 pangsit rebus", price: 24000 },
        { id: "m3", name: "Bakso Ikan (3 pcs)", desc: "Tambahan bakso ikan", price: 9000 },
        { id: "m4", name: "Teh Tawar Panas", desc: "Teh hangat tanpa gula", price: 3000 }
      ] },
    { id: "r7", name: "Ayam Bakar Madu Sinar", cat: "Ayam", rating: 4.6, dist: 2.0, eta: 30, color: "#FF6B6B",
      menu: [
        { id: "m1", name: "Ayam Bakar Madu Paha", desc: "Paha ayam, nasi, lalapan, sambal", price: 28000 },
        { id: "m2", name: "Ayam Bakar Madu Dada", desc: "Dada ayam, nasi, lalapan, sambal", price: 26000 },
        { id: "m3", name: "Tahu Tempe Bakar", desc: "Pendamping, bumbu kecap", price: 7000 },
        { id: "m4", name: "Es Lemon Tea", desc: "Lemon tea dingin", price: 8000 }
      ] },
    { id: "r8", name: "Pisang Nugget Kekinian", cat: "Snack", rating: 4.3, dist: 1.5, eta: 18, color: "#FFD93D",
      menu: [
        { id: "m1", name: "Pisang Nugget Cokelat", desc: "Pisang goreng renyah, topping cokelat", price: 13000 },
        { id: "m2", name: "Pisang Nugget Keju", desc: "Manis gurih, keju parut", price: 14000 },
        { id: "m3", name: "Kentang Goreng", desc: "Kentang crispy bumbu tabur", price: 12000 },
        { id: "m4", name: "Milkshake Vanilla", desc: "Milkshake vanilla dingin", price: 15000 }
      ] }
  ],
  drivers: ["Budi Santoso", "Agus Prayitno", "Rizky Maulana", "Dimas Aditya", "Slamet Riyadi", "Eko Wahyudi", "Fajar Nugraha", "Joko Susilo"],
  replies: [
    "Siap kak, aku udah jalan ya.",
    "Oke kak, lagi agak macet dikit tapi aman.",
    "Baik kak, ditunggu ya sebentar lagi sampai.",
    "Siap, nanti kalau sudah dekat aku kabari lagi.",
    "Noted kak, makasih infonya."
  ]
};
