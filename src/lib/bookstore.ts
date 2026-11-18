import { queryOptions } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { Tables } from '@/integrations/supabase/types';

export type Book = Tables<'books'>;
export type Sale = Tables<'book_sales'> & { book_sale_items: Tables<'book_sale_items'>[] };
export const categories = ['Novel', 'Komik', 'Pelajaran', 'Anak', 'Agama', 'Sejarah'];
export const money = (n: number) => new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(n);
export const pageHead = (page: string, description: string) => ({ meta: [{ title: `${page} — BukuKu Banjarmasin` }, { name: 'description', content: description }, { property: 'og:title', content: `${page} — BukuKu Banjarmasin` }, { property: 'og:description', content: description }, { property: 'og:type', content: 'website' }, { name: 'twitter:card', content: 'summary_large_image' }] });
export const booksOptions = queryOptions({ queryKey: ['books'], queryFn: async () => {
  const { data, error } = await supabase.from('books').select('*').order('created_at');
  if (error) throw error;
  const paths = data.map(b => b.cover).filter((p): p is string => Boolean(p && !p.startsWith('/')));
  const urls: Record<string, string> = {};
  if (paths.length) {
    const { data: signed } = await supabase.storage.from('produk').createSignedUrls(paths, 3600);
    signed?.forEach(s => { if (s.path && s.signedUrl) urls[s.path] = s.signedUrl; });
  }
  return data.map(b => ({ ...b, cover: b.cover?.startsWith('/') ? b.cover : b.cover ? urls[b.cover] ?? null : null }));
} });
export const salesOptions = queryOptions({ queryKey: ['book-sales'], queryFn: async (): Promise<Sale[]> => {
  const { data, error } = await supabase.from('book_sales').select('*,book_sale_items(*)').order('created_at', { ascending: false });
  if (error) throw error;
  return data;
} });
export function cartTotal(items: { price: number; quantity: number }[], discount: number) {
  const subtotal = items.reduce((s, i) => s + i.price * i.quantity, 0);
  return { subtotal, total: Math.round(subtotal * (1 - Math.min(100, Math.max(0, discount)) / 100)) };
}
export const localDay = (d: Date | string) => new Date(d).toLocaleDateString('en-CA', { timeZone: 'Asia/Makassar' });
export function bestSellers(sales: Sale[]) {
  const totals = new Map<string, number>();
  sales.filter(s => s.status === 'Selesai').forEach(s => s.book_sale_items.forEach(i => totals.set(i.title, (totals.get(i.title) ?? 0) + i.quantity)));
  return [...totals].map(([title, quantity]) => ({ title, quantity })).sort((a, b) => b.quantity - a.quantity);
}