-- PESANIN: Simulasi Pemesanan Makanan (Single Migration)
-- Catatan: Katalog 1000 outlet dihasilkan di kode (src/data/generator.ts) dan tidak disimpan di database.

CREATE TYPE public.app_role AS ENUM ('pembeli', 'toko', 'driver', 'admin');

-- 1. PROFILES (tanpa kolom role!)
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  name TEXT NOT NULL DEFAULT 'Pengguna PESANIN',
  email TEXT NOT NULL,
  saldo BIGINT NOT NULL DEFAULT 500000 CHECK (saldo >= 0),
  koin INT NOT NULL DEFAULT 200 CHECK (koin >= 0),
  plus_sampai TIMESTAMPTZ,
  kode_ajak TEXT UNIQUE NOT NULL,
  kode_dipakai TEXT,
  checkin_streak INT NOT NULL DEFAULT 0,
  last_checkin DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 2. USER ROLES (terpisah + SECURITY DEFINER)
CREATE TABLE public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL DEFAULT 'pembeli',
  UNIQUE (user_id, role)
);

CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND role = _role
  );
$$;

-- 3. ADDRESSES
CREATE TABLE public.addresses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  detail TEXT NOT NULL,
  lat DOUBLE PRECISION NOT NULL,
  lng DOUBLE PRECISION NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 4. ORDERS
CREATE TABLE public.orders (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  outlet_id INT NOT NULL,
  outlet_name TEXT NOT NULL,
  outlet_city TEXT NOT NULL,
  outlet_lat DOUBLE PRECISION NOT NULL,
  outlet_lng DOUBLE PRECISION NOT NULL,
  items JSONB NOT NULL,
  subtotal BIGINT NOT NULL,
  ongkir BIGINT NOT NULL DEFAULT 0,
  diskon BIGINT NOT NULL DEFAULT 0,
  koin_dipakai INT NOT NULL DEFAULT 0,
  tip BIGINT NOT NULL DEFAULT 0,
  total BIGINT NOT NULL,
  metode TEXT NOT NULL,
  voucher TEXT,
  status TEXT NOT NULL DEFAULT 'diterima',
  waktu_mulai TIMESTAMPTZ NOT NULL DEFAULT now(),
  jadwal TIMESTAMPTZ,
  ambil_sendiri BOOLEAN NOT NULL DEFAULT false,
  alamat JSONB,
  driver JSONB,
  cook_minutes INT NOT NULL DEFAULT 15,
  distance_km DOUBLE PRECISION NOT NULL DEFAULT 2.0,
  refunded BOOLEAN NOT NULL DEFAULT false,
  koin_awarded BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 5. REVIEWS
CREATE TABLE public.reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  outlet_id INT NOT NULL,
  rating_toko INT NOT NULL CHECK (rating_toko BETWEEN 1 AND 5),
  rating_driver INT CHECK (rating_driver BETWEEN 1 AND 5),
  komentar TEXT,
  foto_data_url TEXT,
  suka_menu JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (order_id)
);

-- 6. COMPLAINTS
CREATE TABLE public.complaints (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  order_id UUID NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  kategori TEXT NOT NULL,
  deskripsi TEXT NOT NULL,
  refund_amount BIGINT NOT NULL DEFAULT 0,
  status TEXT NOT NULL DEFAULT 'selesai',
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (order_id)
);

-- 7. NOTIFICATIONS
CREATE TABLE public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  type TEXT NOT NULL DEFAULT 'info',
  is_read BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- 8. FAVORITES
CREATE TABLE public.favorites (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  outlet_id INT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, outlet_id)
);

-- 9. STOCK OVERRIDES & VOUCHER SETTINGS
CREATE TABLE public.stock_overrides (
  outlet_id INT NOT NULL,
  item_id TEXT NOT NULL,
  available BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (outlet_id, item_id)
);

CREATE TABLE public.voucher_settings (
  code TEXT PRIMARY KEY,
  active BOOLEAN NOT NULL DEFAULT true,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ENABLE RLS ON ALL TABLES
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.addresses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.orders ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.complaints ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.favorites ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.stock_overrides ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voucher_settings ENABLE ROW LEVEL SECURITY;

-- RLS POLICIES
CREATE POLICY "profiles_self_select" ON public.profiles FOR SELECT USING (auth.uid() = id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "profiles_self_update" ON public.profiles FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "roles_select" ON public.user_roles FOR SELECT USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "addresses_all" ON public.addresses FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "orders_select" ON public.orders FOR SELECT USING (
  auth.uid() = user_id OR public.has_role(auth.uid(), 'toko') OR public.has_role(auth.uid(), 'driver') OR public.has_role(auth.uid(), 'admin')
);
CREATE POLICY "orders_insert" ON public.orders FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "orders_update" ON public.orders FOR UPDATE USING (
  auth.uid() = user_id OR public.has_role(auth.uid(), 'toko') OR public.has_role(auth.uid(), 'driver') OR public.has_role(auth.uid(), 'admin')
);
CREATE POLICY "reviews_select" ON public.reviews FOR SELECT USING (true);
CREATE POLICY "reviews_insert" ON public.reviews FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "complaints_all" ON public.complaints FOR ALL USING (auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "notifications_all" ON public.notifications FOR ALL USING (user_id IS NULL OR auth.uid() = user_id OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "favorites_all" ON public.favorites FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "stock_select" ON public.stock_overrides FOR SELECT USING (true);
CREATE POLICY "stock_write" ON public.stock_overrides FOR ALL USING (public.has_role(auth.uid(), 'toko') OR public.has_role(auth.uid(), 'admin'));
CREATE POLICY "voucher_select" ON public.voucher_settings FOR SELECT USING (true);
CREATE POLICY "voucher_write" ON public.voucher_settings FOR ALL USING (public.has_role(auth.uid(), 'admin'));

-- TRIGGER AUTO-PROFILE & PEMBAYARAN ATOMIK
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, name, email, saldo, koin, kode_ajak)
  VALUES (NEW.id, COALESCE(NEW.raw_user_meta_data->>'name', split_part(NEW.email,'@',1)), NEW.email, 500000, 200, upper(substr(md5(NEW.id::text), 1, 6)));
  INSERT INTO public.user_roles (user_id, role) VALUES (NEW.id, 'pembeli') ON CONFLICT DO NOTHING;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.process_payment(_user_id UUID, _total BIGINT, _koin_dipakai INT, _metode TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _p public.profiles;
BEGIN
  SELECT * INTO _p FROM public.profiles WHERE id = _user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profil tidak ditemukan'; END IF;
  IF _koin_dipakai > _p.koin THEN RAISE EXCEPTION 'Koin tidak mencukupi'; END IF;
  IF _metode = 'saldo' AND _p.saldo < _total THEN RAISE EXCEPTION 'Saldo tidak mencukupi'; END IF;
  UPDATE public.profiles
  SET saldo = CASE WHEN _metode = 'saldo' THEN saldo - _total ELSE saldo END,
      koin = koin - _koin_dipakai
  WHERE id = _user_id;
  RETURN jsonb_build_object('ok', true);
END;
$$;

CREATE OR REPLACE FUNCTION public.refund_order(_order_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _o public.orders;
BEGIN
  SELECT * INTO _o FROM public.orders WHERE id = _order_id FOR UPDATE;
  IF NOT FOUND OR _o.refunded THEN RETURN jsonb_build_object('ok', false, 'reason', 'Sudah direfund'); END IF;
  UPDATE public.orders SET refunded = true, status = 'dibatalkan' WHERE id = _order_id;
  UPDATE public.profiles SET saldo = saldo + _o.total, koin = koin + _o.koin_dipakai WHERE id = _o.user_id;
  RETURN jsonb_build_object('ok', true, 'refunded_saldo', _o.total, 'refunded_koin', _o.koin_dipakai);
END;
$$;

CREATE OR REPLACE FUNCTION public.subscribe_plus(_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE _p public.profiles;
BEGIN
  SELECT * INTO _p FROM public.profiles WHERE id = _user_id FOR UPDATE;
  IF _p.saldo < 29000 THEN RAISE EXCEPTION 'Saldo kurang untuk PESANIN Plus'; END IF;
  UPDATE public.profiles
  SET saldo = saldo - 29000,
      plus_sampai = GREATEST(COALESCE(plus_sampai, now()), now()) + interval '30 days'
  WHERE id = _user_id;
  RETURN jsonb_build_object('ok', true);
END;
$$;
