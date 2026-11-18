CREATE TABLE public.books (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), title text NOT NULL, author text NOT NULL, category text NOT NULL DEFAULT 'Novel', price numeric NOT NULL DEFAULT 0, stock integer NOT NULL DEFAULT 0, cover text, created_at timestamptz NOT NULL DEFAULT now(), CONSTRAINT valid_book_values CHECK(price >= 0 AND stock >= 0), CONSTRAINT valid_book_category CHECK(category IN ('Novel','Komik','Pelajaran','Anak','Agama','Sejarah')));
GRANT SELECT ON public.books TO authenticated;
GRANT INSERT, UPDATE, DELETE ON public.books TO authenticated;
GRANT ALL ON public.books TO service_role;
ALTER TABLE public.books ENABLE ROW LEVEL SECURITY;
CREATE POLICY books_read ON public.books FOR SELECT TO authenticated USING(true);
CREATE POLICY books_insert ON public.books FOR INSERT TO authenticated WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE POLICY books_update ON public.books FOR UPDATE TO authenticated USING(public.has_role(auth.uid(),'admin')) WITH CHECK(public.has_role(auth.uid(),'admin'));
CREATE POLICY books_delete ON public.books FOR DELETE TO authenticated USING(public.has_role(auth.uid(),'admin'));
CREATE TABLE public.book_sales (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL DEFAULT auth.uid(), buyer text NOT NULL DEFAULT 'Pelanggan Umum', subtotal numeric NOT NULL, discount numeric NOT NULL DEFAULT 0, total numeric NOT NULL, payment text NOT NULL, paid numeric NOT NULL DEFAULT 0, status text NOT NULL DEFAULT 'Selesai', created_at timestamptz NOT NULL DEFAULT now());
GRANT SELECT ON public.book_sales TO authenticated;
GRANT ALL ON public.book_sales TO service_role;
ALTER TABLE public.book_sales ENABLE ROW LEVEL SECURITY;
CREATE POLICY sales_read ON public.book_sales FOR SELECT TO authenticated USING(user_id=auth.uid() OR public.has_role(auth.uid(),'admin'));
CREATE TABLE public.book_sale_items (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), sale_id uuid NOT NULL REFERENCES public.book_sales(id) ON DELETE CASCADE, book_id uuid REFERENCES public.books(id) ON DELETE SET NULL, title text NOT NULL, quantity integer NOT NULL, price numeric NOT NULL);
GRANT SELECT ON public.book_sale_items TO authenticated;
GRANT ALL ON public.book_sale_items TO service_role;
ALTER TABLE public.book_sale_items ENABLE ROW LEVEL SECURITY;
CREATE POLICY items_read ON public.book_sale_items FOR SELECT TO authenticated USING(EXISTS(SELECT 1 FROM public.book_sales s WHERE s.id=sale_id AND (s.user_id=auth.uid() OR public.has_role(auth.uid(),'admin'))));
CREATE OR REPLACE FUNCTION public.book_checkout(items jsonb, buyer_name text, discount_percent numeric, payment_method text, amount_paid numeric) RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path=public AS $$
DECLARE entry jsonb; b public.books; sum_total numeric:=0; final_total numeric; sale uuid; qty integer; is_admin boolean;
BEGIN
IF auth.uid() IS NULL THEN RAISE EXCEPTION 'Silakan masuk terlebih dahulu'; END IF;
is_admin:=public.has_role(auth.uid(),'admin');
IF jsonb_typeof(items) <> 'array' OR jsonb_array_length(items)=0 OR jsonb_array_length(items)>100 THEN RAISE EXCEPTION 'Keranjang tidak valid'; END IF;
IF discount_percent IS NULL OR discount_percent<0 OR discount_percent>100 THEN RAISE EXCEPTION 'Diskon harus 0 sampai 100 persen'; END IF;
IF payment_method IS NULL OR payment_method NOT IN ('Tunai','QRIS','Transfer') THEN RAISE EXCEPTION 'Pembayaran tidak valid'; END IF;
IF NOT is_admin AND discount_percent<>0 THEN RAISE EXCEPTION 'Diskon hanya untuk pemilik'; END IF;
IF (SELECT count(DISTINCT x->>'id') FROM jsonb_array_elements(items) x) <> jsonb_array_length(items) THEN RAISE EXCEPTION 'Buku duplikat'; END IF;
FOR entry IN SELECT value FROM jsonb_array_elements(items) ORDER BY value->>'id' LOOP
SELECT * INTO b FROM public.books WHERE id=(entry->>'id')::uuid FOR UPDATE;
qty:=(entry->>'quantity')::integer;
IF b.id IS NULL OR qty IS NULL OR qty<1 OR qty>b.stock THEN RAISE EXCEPTION 'Stok buku tidak cukup'; END IF;
sum_total:=sum_total+b.price*qty;
END LOOP;
final_total:=round(sum_total*(1-discount_percent/100));
IF is_admin AND (amount_paid IS NULL OR amount_paid<final_total) THEN RAISE EXCEPTION 'Pembayaran kurang'; END IF;
INSERT INTO public.book_sales(buyer,subtotal,discount,total,payment,paid,status) VALUES(coalesce(nullif(trim(buyer_name),''),'Pelanggan Umum'),sum_total,discount_percent,final_total,payment_method,CASE WHEN is_admin THEN amount_paid ELSE 0 END,CASE WHEN is_admin THEN 'Selesai' ELSE 'Baru' END) RETURNING id INTO sale;
FOR entry IN SELECT value FROM jsonb_array_elements(items) LOOP
SELECT * INTO b FROM public.books WHERE id=(entry->>'id')::uuid;
qty:=(entry->>'quantity')::integer;
INSERT INTO public.book_sale_items(sale_id,book_id,title,quantity,price) VALUES(sale,b.id,b.title,qty,b.price);
UPDATE public.books SET stock=stock-qty WHERE id=b.id;
END LOOP;
RETURN sale;
END $$;
REVOKE ALL ON FUNCTION public.book_checkout(jsonb,text,numeric,text,numeric) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.book_checkout(jsonb,text,numeric,text,numeric) TO authenticated;
INSERT INTO public.books(title,author,category,price,stock,cover) VALUES
('Laskar Pelangi','Andrea Hirata','Novel',89000,24,'/covers/1.svg'),
('Bumi Manusia','Pramoedya Ananta Toer','Novel',125000,18,'/covers/2.svg'),
('Dilan: Dia adalah Dilanku Tahun 1990','Pidi Baiq','Novel',79000,15,'/covers/3.svg'),
('Laut Bercerita','Leila S. Chudori','Novel',115000,4,'/covers/4.svg'),
('Perahu Kertas','Dee Lestari','Novel',99000,12,'/covers/5.svg'),
('Negeri 5 Menara','Ahmad Fuadi','Novel',85000,20,'/covers/6.svg'),
('Bumi','Tere Liye','Novel',99000,16,'/covers/7.svg'),
('Pulang','Tere Liye','Novel',95000,3,'/covers/8.svg'),
('Filosofi Kopi','Dee Lestari','Novel',75000,10,'/covers/9.svg'),
('Sang Pemimpi','Andrea Hirata','Novel',85000,14,'/covers/10.svg'),
('Si Juki: Lika-Liku Anak Kos','Faza Meonk','Komik',65000,11,'/covers/11.svg'),
('Gundala: Son of Lightning','Harya Suraminata','Komik',95000,7,'/covers/12.svg'),
('Matematika untuk SMA/MA Kelas X','Dicky Susanto dkk.','Pelajaran',68000,25,'/covers/13.svg'),
('Bahasa Indonesia untuk SMA/SMK Kelas X','Fadillah Tri Aji dkk.','Pelajaran',62000,22,'/covers/14.svg'),
('Buku Siswa Pendidikan Pancasila Kelas IV','Yusnawan Lubis dkk.','Pelajaran',55000,19,'/covers/15.svg'),
('Si Kancil dan Buaya','Cerita Rakyat Indonesia','Anak',35000,5,'/covers/16.svg'),
('Timun Mas','Cerita Rakyat Indonesia','Anak',35000,17,'/covers/17.svg'),
('Sebuah Seni untuk Bersikap Bodo Amat','Mark Manson','Novel',98000,9,'/covers/18.svg'),
('Sirah Nabawiyah','Shafiyurrahman Al-Mubarakfuri','Agama',155000,8,'/covers/19.svg'),
('Sejarah Indonesia Modern 1200–2008','M. C. Ricklefs','Sejarah',180000,2,'/covers/20.svg');
COMMENT ON TABLE public.books IS 'Bookstore catalog with illustrative demo covers and sample prices';