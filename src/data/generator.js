// Seeded Deterministic Generator for 1000 PESANIN Outlets & Dynamic Menus
// Catatan: Semua nama merek hanya untuk simulasi.

(function(global) {
  function mulberry32(a) {
    return function() {
      let t = (a += 0x6D2B79F5);
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const CITIES_CIREBON = [
    { city: 'Cirebon', area: 'CSB Mall', lat: -6.7185, lng: 108.5506 },
    { city: 'Cirebon', area: 'Grage Mall', lat: -6.7135, lng: 108.5515 },
    { city: 'Cirebon', area: 'Kejaksan', lat: -6.7068, lng: 108.5572 },
    { city: 'Cirebon', area: 'Kesambi', lat: -6.7318, lng: 108.5521 },
    { city: 'Cirebon', area: 'Kedawung', lat: -6.7122, lng: 108.5324 },
    { city: 'Cirebon', area: 'Harjamukti', lat: -6.7485, lng: 108.5458 },
    { city: 'Cirebon', area: 'Plered', lat: -6.7014, lng: 108.4962 },
    { city: 'Cirebon', area: 'Sumber', lat: -6.7621, lng: 108.4783 },
    { city: 'Kuningan', area: 'Kuningan Kota', lat: -6.9833, lng: 108.4833 },
    { city: 'Majalengka', area: 'Majalengka Kota', lat: -6.8333, lng: 108.2167 },
    { city: 'Indramayu', area: 'Indramayu Kota', lat: -6.3265, lng: 108.3228 }
  ];

  const CITIES_OTHER = [
    { city: 'Jakarta', area: 'Menteng', lat: -6.1944, lng: 106.8294 },
    { city: 'Jakarta', area: 'Senopati', lat: -6.2297, lng: 106.8091 },
    { city: 'Jakarta', area: 'Kemang', lat: -6.2607, lng: 106.8135 },
    { city: 'Jakarta', area: 'Kelapa Gading', lat: -6.1588, lng: 106.9056 },
    { city: 'Jakarta', area: 'Tanjung Duren', lat: -6.1753, lng: 106.7869 },
    { city: 'Bandung', area: 'Dago', lat: -6.8904, lng: 107.6132 },
    { city: 'Bandung', area: 'Braga', lat: -6.9175, lng: 107.6094 },
    { city: 'Bandung', area: 'Buah Batu', lat: -6.9445, lng: 107.6285 },
    { city: 'Semarang', area: 'Simpang Lima', lat: -6.9900, lng: 110.4225 },
    { city: 'Semarang', area: 'Tembalang', lat: -7.0521, lng: 110.4398 },
    { city: 'Yogyakarta', area: 'Malioboro', lat: -7.7926, lng: 110.3658 },
    { city: 'Yogyakarta', area: 'Sleman', lat: -7.7520, lng: 110.3775 },
    { city: 'Surabaya', area: 'Tunjungan', lat: -7.2624, lng: 112.7393 },
    { city: 'Surabaya', area: 'Gubeng', lat: -7.2733, lng: 112.7489 },
    { city: 'Pekalongan', area: 'Pekalongan Barat', lat: -6.8886, lng: 109.6753 },
    { city: 'Batang', area: 'Batang Kota', lat: -6.9081, lng: 109.7304 }
  ];

  // 42 Merek dengan warna kemasan, kategori, dan wordmark
  const BRANDS = [
    { name: "McDonald's", cat: 'Cepat Saji', color: '#DA291C', accent: '#FFC72C', text: '#FFFFFF', avgPrice: 45000, sig: [
      { n: 'Big Mac', p: 52000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'McSpicy Chicken Burger', p: 49000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'PaNas Spesial Ayam', p: 46000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'French Fries Large', p: 28000, svg: 'kentang', mc: 'Dessert' },
      { n: 'McFlurry Oreo', p: 19000, svg: 'es_krim', mc: 'Dessert' },
      { n: 'Iced Coffee Float', p: 24000, svg: 'es_kopi', mc: 'Minuman' }
    ]},
    { name: 'KFC', cat: 'Cepat Saji', color: '#E4002B', accent: '#FFFFFF', text: '#FFFFFF', avgPrice: 42000, sig: [
      { n: 'Super Besar 1', p: 44000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Zinger Burger', p: 43000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'Winger Combo', p: 39000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'KFC Sundae Cokelat', p: 14000, svg: 'es_krim', mc: 'Dessert' },
      { n: 'Mocha Float', p: 18000, svg: 'es_kopi', mc: 'Minuman' }
    ]},
    { name: 'Burger King', cat: 'Cepat Saji', color: '#D62300', accent: '#FF8732', text: '#FFFFFF', avgPrice: 48000, sig: [
      { n: 'Whopper Jr', p: 46000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'Double Cheeseburger', p: 54000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'King Chicken', p: 42000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'King Fries', p: 25000, svg: 'kentang', mc: 'Dessert' },
      { n: 'Milo Float', p: 20000, svg: 'minuman_es', mc: 'Minuman' }
    ]},
    { name: 'A&W', cat: 'Cepat Saji', color: '#7A3E1D', accent: '#F58220', text: '#FFFFFF', avgPrice: 45000, sig: [
      { n: 'Aroma Chicken 2pcs', p: 48000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Mozza Burger', p: 45000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'Curly Fries', p: 29000, svg: 'kentang', mc: 'Dessert' },
      { n: 'RB Float Classic', p: 22000, svg: 'minuman_es', mc: 'Minuman' }
    ]},
    { name: 'Texas Chicken', cat: 'Cepat Saji', color: '#C8102E', accent: '#F2A900', text: '#FFFFFF', avgPrice: 40000, sig: [
      { n: 'Honey Butter Biscuit', p: 18000, svg: 'roti', mc: 'Dessert' },
      { n: 'Crunchy Chicken Rice', p: 39000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Tex Supreme Burger', p: 42000, svg: 'burger', mc: 'Makanan Utama' }
    ]},
    { name: 'HokBen', cat: 'Jepang', color: '#FDB913', accent: '#E31837', text: '#1F2937', avgPrice: 44000, sig: [
      { n: 'Bento Special 1', p: 58000, svg: 'katsu', mc: 'Makanan Utama' },
      { n: 'Chicken Katsu Set', p: 44000, svg: 'katsu', mc: 'Makanan Utama' },
      { n: 'Ebi Furai 3pcs', p: 36000, svg: 'udang', mc: 'Makanan Utama' },
      { n: 'Ocha Dingin', p: 12000, svg: 'minuman_es', mc: 'Minuman' }
    ]},
    { name: 'Richeese Factory', cat: 'Cepat Saji', color: '#D71920', accent: '#FFD100', text: '#FFFFFF', avgPrice: 43000, sig: [
      { n: 'Fire Chicken Level 3', p: 45000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Richoco Flying Chicken', p: 42000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Pink Lava', p: 18000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Cheese Wedges', p: 24000, svg: 'kentang', mc: 'Dessert' }
    ]},
    { name: 'Pizza Hut', cat: 'Cepat Saji', color: '#EE3124', accent: '#111827', text: '#FFFFFF', avgPrice: 65000, sig: [
      { n: 'Meat Lovers Personal', p: 55000, svg: 'pizza', mc: 'Makanan Utama' },
      { n: 'Super Supreme Pan', p: 89000, svg: 'pizza', mc: 'Makanan Utama' },
      { n: 'Beef Fettuccine', p: 49000, svg: 'pasta', mc: 'Makanan Utama' },
      { n: 'Choco Puff Pastry', p: 28000, svg: 'croissant', mc: 'Dessert' }
    ]},
    { name: "Domino's", cat: 'Cepat Saji', color: '#006491', accent: '#E31837', text: '#FFFFFF', avgPrice: 58000, sig: [
      { n: 'American Classic Cheeseburger', p: 62000, svg: 'pizza', mc: 'Makanan Utama' },
      { n: 'Extravaganzza Medium', p: 79000, svg: 'pizza', mc: 'Makanan Utama' },
      { n: 'Choco Lava Cake', p: 32000, svg: 'brownies', mc: 'Dessert' }
    ]},
    { name: 'Geprek Bensu', cat: 'Ayam & Bebek', color: '#D32F2F', accent: '#FFC107', text: '#FFFFFF', avgPrice: 28000, sig: [
      { n: 'Paket Geprek Sambal Matah', p: 27000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Geprek Keju Leleh', p: 32000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Nasi Telur Geprek', p: 20000, svg: 'nasi_telur', mc: 'Makanan Utama' }
    ]},
    { name: 'Mie Gacoan', cat: 'Mie & Bakso', color: '#E91E63', accent: '#00BCD4', text: '#FFFFFF', avgPrice: 18000, sig: [
      { n: 'Mie Suit', p: 13500, svg: 'mie', mc: 'Makanan Utama' },
      { n: 'Mie Hompimpa Level 4', p: 14500, svg: 'mie', mc: 'Makanan Utama' },
      { n: 'Udang Rambutan', p: 13000, svg: 'udang', mc: 'Makanan Utama' },
      { n: 'Siomay Ayam', p: 12000, svg: 'gyoza', mc: 'Dessert' },
      { n: 'Es Gobak Sodor', p: 13000, svg: 'minuman_es', mc: 'Minuman' }
    ]},
    { name: 'Kopi Kenangan', cat: 'Kopi', color: '#2B2118', accent: '#D49A6A', text: '#FFFFFF', avgPrice: 24000, sig: [
      { n: 'Kopi Kenangan Mantan', p: 22000, svg: 'es_kopi', mc: 'Minuman' },
      { n: 'Caramel Macchiato', p: 28000, svg: 'latte', mc: 'Minuman' },
      { n: 'Americano Panas', p: 19000, svg: 'kopi_panas', mc: 'Minuman' },
      { n: 'Butter Croissant', p: 24000, svg: 'croissant', mc: 'Dessert' }
    ]},
    { name: 'Janji Jiwa', cat: 'Kopi', color: '#1F2937', accent: '#F59E0B', text: '#FFFFFF', avgPrice: 23000, sig: [
      { n: 'Es Kopi Susu Jiwa', p: 21000, svg: 'es_kopi', mc: 'Minuman' },
      { n: 'Soy Matcha Latte', p: 27000, svg: 'latte', mc: 'Minuman' },
      { n: 'Jiwa Toast Egg & Cheese', p: 28000, svg: 'roti', mc: 'Makanan Utama' }
    ]},
    { name: 'Fore', cat: 'Kopi', color: '#065F46', accent: '#A7F3D0', text: '#FFFFFF', avgPrice: 32000, sig: [
      { n: 'Butterscotch Sea Salt Latte', p: 35000, svg: 'latte', mc: 'Minuman' },
      { n: 'Aren Latte', p: 30000, svg: 'es_kopi', mc: 'Minuman' },
      { n: 'Almond Croissant', p: 29000, svg: 'croissant', mc: 'Dessert' }
    ]},
    { name: 'Starbucks', cat: 'Kopi', color: '#00704A', accent: '#FFFFFF', text: '#FFFFFF', avgPrice: 52000, sig: [
      { n: 'Caramel Macchiato Iced', p: 59000, svg: 'latte', mc: 'Minuman' },
      { n: 'Asian Dolce Latte', p: 56000, svg: 'es_kopi', mc: 'Minuman' },
      { n: 'Caffe Americano Hot', p: 42000, svg: 'kopi_panas', mc: 'Minuman' },
      { n: 'Classic Cheesecake', p: 45000, svg: 'kue_potong', mc: 'Dessert' }
    ]},
    { name: 'Tomoro', cat: 'Kopi', color: '#EA580C', accent: '#FFF7ED', text: '#FFFFFF', avgPrice: 22000 },
    { name: 'Point Coffee', cat: 'Kopi', color: '#15803D', accent: '#FACC15', text: '#FFFFFF', avgPrice: 22000 },
    { name: 'Chatime', cat: 'Minuman', color: '#6D28D9', accent: '#FDE047', text: '#FFFFFF', avgPrice: 28000, sig: [
      { n: 'Pearl Milk Tea', p: 28000, svg: 'boba', mc: 'Minuman' },
      { n: 'Hazelnut Chocolate Milk Tea', p: 30000, svg: 'boba', mc: 'Minuman' }
    ]},
    { name: 'Haus!', cat: 'Minuman', color: '#DB2777', accent: '#FEF08A', text: '#FFFFFF', avgPrice: 18000 },
    { name: 'Es Teh Indonesia', cat: 'Minuman', color: '#16A34A', accent: '#DCFCE7', text: '#FFFFFF', avgPrice: 17000 },
    { name: 'Mixue', cat: 'Minuman', color: '#DC2626', accent: '#FFFFFF', text: '#FFFFFF', avgPrice: 16000 },
    { name: 'Xing Fu Tang', cat: 'Minuman', color: '#78350F', accent: '#FDE68A', text: '#FFFFFF', avgPrice: 38000 },
    { name: 'Gulu Gulu', cat: 'Minuman', color: '#F97316', accent: '#FFFBEB', text: '#FFFFFF', avgPrice: 29000 },
    { name: 'Tiger Sugar', cat: 'Minuman', color: '#111827', accent: '#F59E0B', text: '#FFFFFF', avgPrice: 36000 },
    { name: 'J.CO', cat: 'Roti & Kue', color: '#9A3412', accent: '#FDBA74', text: '#FFFFFF', avgPrice: 34000 },
    { name: "Dunkin'", cat: 'Roti & Kue', color: '#EC4899', accent: '#F97316', text: '#FFFFFF', avgPrice: 30000 },
    { name: 'Breadtalk', cat: 'Roti & Kue', color: '#B45309', accent: '#FEF3C7', text: '#FFFFFF', avgPrice: 26000 },
    { name: 'Holland Bakery', cat: 'Roti & Kue', color: '#1E3A8A', accent: '#FBBF24', text: '#FFFFFF', avgPrice: 28000 },
    { name: 'Sour Sally', cat: 'Dessert', color: '#10B981', accent: '#111827', text: '#FFFFFF', avgPrice: 45000 },
    { name: 'Cinnabon', cat: 'Roti & Kue', color: '#0369A1', accent: '#FDE68A', text: '#FFFFFF', avgPrice: 42000 },
    { name: 'Pancious', cat: 'Dessert', color: '#9333EA', accent: '#F3E8FF', text: '#FFFFFF', avgPrice: 55000 },
    { name: 'Bolu Meranti', cat: 'Roti & Kue', color: '#BE123C', accent: '#FFE4E6', text: '#FFFFFF', avgPrice: 48000 },
    { name: 'Sate Khas Senayan', cat: 'Nusantara', color: '#854D0E', accent: '#FEF08A', text: '#FFFFFF', avgPrice: 56000 },
    { name: 'Bakso Boedjangan', cat: 'Mie & Bakso', color: '#B91C1C', accent: '#FCA5A5', text: '#FFFFFF', avgPrice: 32000 },
    { name: 'Gudeg Yu Djum', cat: 'Nusantara', color: '#713F12', accent: '#FDE68A', text: '#FFFFFF', avgPrice: 35000 },
    { name: 'Warung Nasi Padang', cat: 'Nusantara', color: '#991B1B', accent: '#FACC15', text: '#FFFFFF', avgPrice: 30000 },
    { name: 'Martabak', cat: 'Dessert', color: '#A16207', accent: '#FEF9C3', text: '#FFFFFF', avgPrice: 42000 },
    { name: 'Seafood', cat: 'Nusantara', color: '#0284C7', accent: '#E0F2FE', text: '#FFFFFF', avgPrice: 54000 },
    { name: 'Yoshinoya', cat: 'Jepang', color: '#EA580C', accent: '#111827', text: '#FFFFFF', avgPrice: 49000 },
    { name: 'Ramen', cat: 'Jepang', color: '#B91C1C', accent: '#FEF2F2', text: '#FFFFFF', avgPrice: 46000 },
    { name: 'Sushi', cat: 'Jepang', color: '#0F172A', accent: '#F43F5E', text: '#FFFFFF', avgPrice: 52000 },
    { name: 'Tteokbokki', cat: 'Korea', color: '#E11D48', accent: '#FFE4E6', text: '#FFFFFF', avgPrice: 38000 }
  ];

  const CATEGORY_TEMPLATES = {
    'Cepat Saji': [
      { n: 'Crispy Chicken Rice', p: 36000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Classic Beef Burger', p: 42000, svg: 'burger', mc: 'Makanan Utama' },
      { n: 'Cheesy Fries', p: 24000, svg: 'kentang', mc: 'Dessert' },
      { n: 'Creamy Carbonara', p: 44000, svg: 'pasta', mc: 'Makanan Utama' },
      { n: 'Pepperoni Slice', p: 35000, svg: 'pizza', mc: 'Makanan Utama' },
      { n: 'Ice Lemon Tea', p: 15000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Vanilla Cone', p: 12000, svg: 'es_krim', mc: 'Dessert' },
      { n: 'Nasi Telur Dadar Crispy', p: 22000, svg: 'nasi_telur', mc: 'Makanan Utama' }
    ],
    'Kopi': [
      { n: 'Es Kopi Susu Gula Aren', p: 22000, svg: 'es_kopi', mc: 'Minuman' },
      { n: 'Hot Caffe Latte', p: 28000, svg: 'latte', mc: 'Minuman' },
      { n: 'Black Americano', p: 20000, svg: 'kopi_panas', mc: 'Minuman' },
      { n: 'Matcha Cream Iced', p: 29000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Butter Croissant', p: 24000, svg: 'croissant', mc: 'Dessert' },
      { n: 'Fudge Brownies', p: 25000, svg: 'brownies', mc: 'Dessert' },
      { n: 'Roti Bakar Cokelat Keju', p: 23000, svg: 'roti', mc: 'Makanan Utama' },
      { n: 'Tiramisu Slice', p: 32000, svg: 'kue_potong', mc: 'Dessert' }
    ],
    'Minuman': [
      { n: 'Brown Sugar Boba Milk', p: 26000, svg: 'boba', mc: 'Minuman' },
      { n: 'Mango Yakult Breeze', p: 22000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Strawberry Milk Boba', p: 27000, svg: 'boba', mc: 'Minuman' },
      { n: 'Matcha Cheese Foam', p: 28000, svg: 'latte', mc: 'Minuman' },
      { n: 'Sundae Boba Cone', p: 16000, svg: 'es_krim', mc: 'Dessert' },
      { n: 'Classic Jasmine Tea', p: 15000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Mini Croissant Bite', p: 19000, svg: 'croissant', mc: 'Dessert' },
      { n: 'Choco Donut', p: 14000, svg: 'donat', mc: 'Dessert' }
    ],
    'Roti & Kue': [
      { n: 'Glazed Donut Box (3pcs)', p: 30000, svg: 'donat', mc: 'Dessert' },
      { n: 'Almond Butter Croissant', p: 26000, svg: 'croissant', mc: 'Dessert' },
      { n: 'Soft Milk Bun', p: 18000, svg: 'roti', mc: 'Makanan Utama' },
      { n: 'Red Velvet Slice Cake', p: 34000, svg: 'kue_potong', mc: 'Dessert' },
      { n: 'Dark Choco Brownies', p: 29000, svg: 'brownies', mc: 'Dessert' },
      { n: 'Fluffy Maple Pancake', p: 32000, svg: 'pancake', mc: 'Dessert' },
      { n: 'Iced Latte Classic', p: 24000, svg: 'es_kopi', mc: 'Minuman' },
      { n: 'Hot Cappuccino', p: 24000, svg: 'kopi_panas', mc: 'Minuman' }
    ],
    'Dessert': [
      { n: 'Fluffy Berry Pancake', p: 38000, svg: 'pancake', mc: 'Dessert' },
      { n: 'Fudgy Choco Brownies', p: 32000, svg: 'brownies', mc: 'Dessert' },
      { n: 'Yogurt Cone Berry', p: 29000, svg: 'es_krim', mc: 'Dessert' },
      { n: 'Cheese Cake Slice', p: 36000, svg: 'kue_potong', mc: 'Dessert' },
      { n: 'Martabak Manis Mini', p: 28000, svg: 'pancake', mc: 'Makanan Utama' },
      { n: 'Glazed Sugar Donut', p: 15000, svg: 'donat', mc: 'Dessert' },
      { n: 'Iced Berry Fizz', p: 22000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Caramel Latte', p: 26000, svg: 'latte', mc: 'Minuman' }
    ],
    'Nusantara': [
      { n: 'Sate Ayam Bumbu Kacang', p: 38000, svg: 'sate', mc: 'Makanan Utama' },
      { n: 'Nasi Rendang + Telur Balado', p: 34000, svg: 'nasi_telur', mc: 'Makanan Utama' },
      { n: 'Soto Ayam Lamongan', p: 28000, svg: 'soto', mc: 'Makanan Utama' },
      { n: 'Udang Saus Padang', p: 48000, svg: 'udang', mc: 'Makanan Utama' },
      { n: 'Ayam Bakar Madu', p: 35000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Es Teh Manis Jumbo', p: 10000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Es Jeruk Peras', p: 14000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Kue Lapis Legit', p: 22000, svg: 'kue_potong', mc: 'Dessert' }
    ],
    'Ayam & Bebek': [
      { n: 'Ayam Geprek Sambal Bawang', p: 26000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Nasi Telur Krispi Sambal', p: 19000, svg: 'nasi_telur', mc: 'Makanan Utama' },
      { n: 'Ayam Bakar Kremes', p: 31000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Soto Ayam Kampung', p: 25000, svg: 'soto', mc: 'Makanan Utama' },
      { n: 'Es Teh Tawar/Manis', p: 9000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Es Milo Susu', p: 16000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Puding Cokelat', p: 14000, svg: 'kue_potong', mc: 'Dessert' },
      { n: 'Kentang Goreng Gurih', p: 18000, svg: 'kentang', mc: 'Dessert' }
    ],
    'Mie & Bakso': [
      { n: 'Mie Ayam Bakso Urat', p: 26000, svg: 'mie', mc: 'Makanan Utama' },
      { n: 'Bakso Kuah Kaldu Spesial', p: 28000, svg: 'soto', mc: 'Makanan Utama' },
      { n: 'Mie Pedas Manis', p: 21000, svg: 'mie', mc: 'Makanan Utama' },
      { n: 'Pangsit Goreng Udang', p: 18000, svg: 'gyoza', mc: 'Makanan Utama' },
      { n: 'Udang Keju Crispy', p: 20000, svg: 'udang', mc: 'Dessert' },
      { n: 'Es Campur Segar', p: 16000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Es Teh Lemon', p: 12000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Es Krim Cone Vanila', p: 12000, svg: 'es_krim', mc: 'Dessert' }
    ],
    'Jepang': [
      { n: 'Chicken Katsu Curry Bowl', p: 46000, svg: 'katsu', mc: 'Makanan Utama' },
      { n: 'Tonkotsu Ramen Spesial', p: 48000, svg: 'mie', mc: 'Makanan Utama' },
      { n: 'Salmon Nigiri Set (6pcs)', p: 54000, svg: 'sushi', mc: 'Makanan Utama' },
      { n: 'Pan-Seared Gyoza (5pcs)', p: 28000, svg: 'gyoza', mc: 'Makanan Utama' },
      { n: 'Takoyaki Gurita (6pcs)', p: 29000, svg: 'takoyaki', mc: 'Dessert' },
      { n: 'Ebi Tempura', p: 36000, svg: 'udang', mc: 'Makanan Utama' },
      { n: 'Cold Ocha Refill', p: 12000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Matcha Soft Serve', p: 22000, svg: 'es_krim', mc: 'Dessert' }
    ],
    'Korea': [
      { n: 'Spicy Tteokbokki + Odeng', p: 36000, svg: 'takoyaki', mc: 'Makanan Utama' },
      { n: 'K-Chicken Yangnyeom', p: 42000, svg: 'ayam', mc: 'Makanan Utama' },
      { n: 'Ramyeon Keju Telur', p: 34000, svg: 'mie', mc: 'Makanan Utama' },
      { n: 'Mandu Goreng (5pcs)', p: 26000, svg: 'gyoza', mc: 'Makanan Utama' },
      { n: 'Kimbap Beef', p: 32000, svg: 'sushi', mc: 'Makanan Utama' },
      { n: 'Yuzu Ade Segar', p: 22000, svg: 'minuman_es', mc: 'Minuman' },
      { n: 'Banana Milk Boba', p: 26000, svg: 'boba', mc: 'Minuman' },
      { n: 'Bingsu Cone', p: 20000, svg: 'es_krim', mc: 'Dessert' }
    ]
  };

  const LABELS = ['Promo', 'Terlaris', 'Baru', null, null];
  const OPEN_HOURS = [
    { open: 6, close: 22 },
    { open: 8, close: 22 },
    { open: 9, close: 23 },
    { open: 10, close: 22 },
    { open: 0, close: 24 }
  ];

  let _cachedOutlets = null;

  function generateOutlets() {
    if (_cachedOutlets) return _cachedOutlets;
    const rng = mulberry32(20261209);
    const outlets = [];
    for (let i = 1; i <= 1000; i++) {
      const brand = BRANDS[(i - 1) % BRANDS.length];
      // 45% (450 outlet) di Cirebon & sekitarnya
      const isCirebon = i <= 450;
      const locPool = isCirebon ? CITIES_CIREBON : CITIES_OTHER;
      const loc = locPool[Math.floor(rng() * locPool.length)];
      const lat = +(loc.lat + (rng() - 0.5) * 0.045).toFixed(5);
      const lng = +(loc.lng + (rng() - 0.5) * 0.045).toFixed(5);
      const rating = +(3.8 + rng() * 1.2).toFixed(1);
      const oh = OPEN_HOURS[Math.floor(rng() * OPEN_HOURS.length)];
      const label = i % 25 === 0 ? 'Flash Sale' : LABELS[Math.floor(rng() * LABELS.length)];
      const cookMinutes = 10 + Math.floor(rng() * 18);
      const priceTier = Math.round(brand.avgPrice * (0.85 + rng() * 0.3) / 1000) * 1000;
      const promoText = i % 25 === 0 ? 'Flash Sale 30%' : (label === 'Promo' ? 'Diskon s.d. 25%' : null);

      outlets.push({
        id: i,
        brandName: brand.name,
        name: `${brand.name} - ${loc.area}, ${loc.city}`,
        shortLoc: `${loc.area}, ${loc.city}`,
        city: loc.city,
        category: brand.cat,
        brandColor: brand.color,
        brandAccent: brand.accent,
        brandText: brand.text,
        lat,
        lng,
        rating: Math.min(5.0, rating),
        reviewCount: 40 + Math.floor(rng() * 960),
        openHour: oh.open,
        closeHour: oh.close,
        label,
        promoText,
        isFlashSale: i % 25 === 0,
        cookMinutes,
        avgPrice: priceTier,
        heroSvg: (brand.sig && brand.sig[0] ? brand.sig[0].svg : (CATEGORY_TEMPLATES[brand.cat] || CATEGORY_TEMPLATES['Cepat Saji'])[0].svg)
      });
    }
    _cachedOutlets = outlets;
    return outlets;
  }

  function isOutletOpen(outlet, dateObj) {
    const h = (dateObj || new Date()).getHours();
    if (outlet.openHour === 0 && outlet.closeHour === 24) return true;
    return h >= outlet.openHour && h < outlet.closeHour;
  }

  function getOutletMenu(outlet) {
    const rng = mulberry32(outlet.id * 7919 + 1337);
    const brand = BRANDS.find(b => b.name === outlet.brandName) || BRANDS[0];
    const basePool = CATEGORY_TEMPLATES[outlet.category] || CATEGORY_TEMPLATES['Cepat Saji'];
    const combined = [];
    const seen = new Set();

    if (brand.sig) {
      brand.sig.forEach(item => {
        if (!seen.has(item.n)) {
          seen.add(item.n);
          combined.push(item);
        }
      });
    }
    basePool.forEach(item => {
      if (!seen.has(item.n)) {
        seen.add(item.n);
        combined.push(item);
      }
    });

    const targetCount = 8 + Math.floor(rng() * 5); // 8 - 12 menu
    const menus = [];
    for (let idx = 0; idx < Math.min(targetCount - 1, combined.length); idx++) {
      const tpl = combined[idx];
      const basePrice = Math.round(tpl.p / 500) * 500;
      const isFlash = outlet.isFlashSale && idx < 3;
      const finalPrice = isFlash ? Math.round((basePrice * 0.7) / 500) * 500 : basePrice;
      menus.push({
        id: `${outlet.id}-m${idx + 1}`,
        name: tpl.n,
        desc: `${tpl.n} khas ${outlet.brandName} dibuat segar setiap pesanan.`,
        category: tpl.mc,
        svgType: tpl.svg,
        originalPrice: basePrice,
        price: finalPrice,
        isFlashSale: isFlash,
        baseLikes: 12 + Math.floor(rng() * 140),
        options: {
          pedas: tpl.mc === 'Makanan Utama' ? ['Tidak Pedas', 'Sedang', 'Pedas', 'Ekstra Pedas'] : null,
          esGula: tpl.mc === 'Minuman' ? ['Normal Es & Gula', 'Less Ice / Less Sugar', 'No Ice / Normal', 'Panas'] : null,
          kemasan: ['Kemasan Standar', 'Ramah Lingkungan (+Rp0)', 'Pisah Saus/Es']
        }
      });
    }

    // Tiap toko punya Paket Hemat
    const mainItem = menus.find(m => m.category === 'Makanan Utama') || menus[0];
    const drinkItem = menus.find(m => m.category === 'Minuman') || menus[menus.length - 1];
    const bundleOrig = (mainItem.originalPrice + (drinkItem ? drinkItem.originalPrice : 15000));
    const bundlePrice = Math.round((bundleOrig * 0.82) / 500) * 500;
    menus.unshift({
      id: `${outlet.id}-hemat`,
      name: `Paket Hemat ${outlet.brandName}`,
      desc: `${mainItem.name} + ${drinkItem ? drinkItem.name : 'Minuman Segar'} lebih hemat 18%!`,
      category: 'Makanan Utama',
      svgType: mainItem.svgType,
      originalPrice: bundleOrig,
      price: outlet.isFlashSale ? Math.round((bundlePrice * 0.85) / 500) * 500 : bundlePrice,
      isFlashSale: outlet.isFlashSale,
      isPaketHemat: true,
      baseLikes: 45 + Math.floor(rng() * 180),
      options: {
        pedas: ['Tidak Pedas', 'Sedang', 'Pedas'],
        esGula: ['Normal Es & Gula', 'Less Ice / Less Sugar'],
        kemasan: ['Kemasan Paket Hemat', 'Pisah Kuah/Es']
      }
    });

    return menus;
  }

  function haversineKm(lat1, lng1, lat2, lng2) {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLng = (lng2 - lng1) * Math.PI / 180;
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLng / 2) ** 2;
    return +(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(2);
  }

  global.PesaninGen = {
    generateOutlets,
    getOutletMenu,
    isOutletOpen,
    haversineKm,
    BRANDS
  };
})(window);
