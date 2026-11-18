import { Link, useNavigate } from '@tanstack/react-router';
import { useQueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { LayoutDashboard, BookOpen, ShoppingBag, ChartNoAxesCombined, LogOut, ArrowUpRight } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

export function AppShell({ role, email, children }: { role: string; email: string; children: ReactNode }) {
 const navigate = useNavigate(); const qc = useQueryClient();
 const logout = async () => { if (!confirm('Yakin ingin keluar?')) return; await qc.cancelQueries(); qc.clear(); await supabase.auth.signOut(); toast.success('Berhasil keluar'); navigate({ to: '/auth', replace: true }); };
 const items = [{ to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard }, { to: '/produk', label: 'Katalog Buku', icon: BookOpen }, { to: '/pesanan', label: role === 'admin' ? 'Kasir / Penjualan' : 'Pesanan Saya', icon: ShoppingBag }, ...(role === 'admin' ? [{ to: '/admin', label: 'Laporan', icon: ChartNoAxesCombined }] : [])] as const;
 return <div className="min-h-screen bg-background">
  <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 flex-col border-r bg-card px-5 py-8 lg:flex">
   <Link to="/dashboard" className="flex items-center gap-3 text-primary"><BookOpen className="h-9 w-9"/><div><p className="display-serif text-2xl font-bold">BukuKu<span className="text-accent">.</span></p><p className="text-[11px] tracking-widest text-muted-foreground">BANJARMASIN</p></div></Link>
   <p className="mb-3 mt-12 text-[10px] font-semibold tracking-widest text-muted-foreground">RUANG KERJA</p>
   <nav className="space-y-2">{items.map(it => <Link key={it.to} to={it.to} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-muted-foreground" activeProps={{ className: 'bg-secondary text-primary' }}><it.icon className="h-5 w-5"/>{it.label}</Link>)}</nav>
   <div className="mt-auto border-t pt-5"><div className="mb-4 flex gap-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-secondary font-bold text-primary">{email[0]?.toUpperCase() ?? 'B'}</div><div className="min-w-0"><p className="text-sm font-semibold">{role === 'admin' ? 'Pemilik Toko' : 'Pelanggan'}</p><p className="truncate text-[11px] text-muted-foreground">{email}</p></div></div><Button onClick={logout} variant="ghost" className="w-full justify-start text-muted-foreground"><LogOut/> Keluar</Button></div>
  </aside>
  <div className="lg:ml-60"><header className="flex h-20 items-center justify-between border-b bg-card px-5 md:px-9"><div><p className="hidden text-sm text-muted-foreground lg:block">Toko Buku <span className="mx-2">/</span> <span className="font-medium text-foreground">BukuKu Banjarmasin</span></p><Link to="/dashboard" className="display-serif text-xl font-bold text-primary lg:hidden">BukuKu Banjarmasin</Link></div><div className="flex items-center gap-3"><span className="hidden text-xs text-muted-foreground sm:block">{new Date().toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long' })}</span><span className="rounded-full bg-secondary px-3 py-1 text-xs font-semibold text-primary">{role === 'admin' ? 'Pemilik' : 'Pelanggan'}</span><Button title="Keluar" aria-label="Keluar" size="icon" variant="ghost" className="lg:hidden" onClick={logout}><LogOut/></Button></div></header>
   <main className="mx-auto max-w-[1500px] px-5 py-7 pb-28 md:px-9 lg:pb-10">{children}</main>
   <footer className="hidden justify-between border-t px-9 py-5 text-xs text-muted-foreground lg:flex"><span>© {new Date().getFullYear()} BukuKu Banjarmasin</span><span className="flex items-center gap-1">Setiap buku, sebuah cerita <ArrowUpRight className="h-3 w-3"/></span></footer>
  </div>
  <nav className="fixed inset-x-0 bottom-0 z-30 flex border-t bg-card lg:hidden">{items.map(it => <Link key={it.to} to={it.to} className="flex min-w-0 flex-1 flex-col items-center gap-1 px-1 py-3 text-[10px] font-medium text-muted-foreground" activeProps={{ className: 'text-primary bg-secondary' }}><it.icon className="h-5 w-5"/>{it.label}</Link>)}</nav>
 </div>;
}
