ALTER TABLE public.book_sales ADD COLUMN is_demo boolean NOT NULL DEFAULT false;
INSERT INTO public.book_sales(id,user_id,buyer,subtotal,discount,total,payment,paid,status,created_at,is_demo)
SELECT ('10000000-0000-0000-0000-'||lpad(d.n::text,12,'0'))::uuid,r.user_id,'Penjualan Contoh',b.price*d.qty,0,b.price*d.qty,'Tunai',b.price*d.qty,'Selesai',date_trunc('day',now())-make_interval(days=>6-d.n)+interval '3 hours',true
FROM (VALUES(0,'Laskar Pelangi',3),(1,'Bumi Manusia',2),(2,'Laskar Pelangi',4),(3,'Laut Bercerita',2),(4,'Negeri 5 Menara',3),(5,'Laskar Pelangi',5),(6,'Bumi Manusia',4)) d(n,title,qty)
JOIN public.books b ON b.title=d.title CROSS JOIN (SELECT user_id FROM public.user_roles WHERE role='admin' LIMIT 1) r;
INSERT INTO public.book_sale_items(sale_id,book_id,title,quantity,price)
SELECT s.id,b.id,b.title,(s.subtotal/b.price)::integer,b.price FROM public.book_sales s JOIN public.books b ON b.title=CASE WHEN right(s.id::text,1) IN ('0','2','5') THEN 'Laskar Pelangi' WHEN right(s.id::text,1) IN ('1','6') THEN 'Bumi Manusia' WHEN right(s.id::text,1)='3' THEN 'Laut Bercerita' ELSE 'Negeri 5 Menara' END WHERE s.is_demo=true;