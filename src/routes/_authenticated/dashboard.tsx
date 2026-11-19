import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Package, ShoppingCart, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { rupiah, startOfToday } from "@/lib/warung";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Beranda — WarungKu Banjarmasin" }, { name: "description", content: "Ringkasan produk, pesanan, dan pendapatan hari ini." }, { property: "og:title", content: "Beranda — WarungKu" }, { property: "og:description", content: "Ringkasan warung hari ini." }] }),
  component: Dashboard,
});

function Dashboard() {
  const { role } = Route.useRouteContext();
  const { data } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const [p, o, today] = await Promise.all([
        supabase.from("products").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("id", { count: "exact", head: true }),
        supabase.from("orders").select("total_harga").gte("tanggal", startOfToday()),
      ]);
      return {
        produk: p.count ?? 0,
        pesanan: o.count ?? 0,
        pendapatan: (today.data ?? []).reduce((s, r) => s + Number(r.total_harga), 0),
      };
    },
  });
  const cards = [
    { label: "Total Produk", value: String(data?.produk ?? 0), icon: Package, tone: "bg-secondary text-primary" },
    { label: role === "admin" ? "Total Pesanan" : "Pesanan Saya", value: String(data?.pesanan ?? 0), icon: ShoppingCart, tone: "bg-accent-soft text-accent" },
  ];
  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">Halo! 👋</h1>
      <div className="bg-hero shadow-card rounded-2xl p-5 text-primary-foreground">
        <div className="flex items-center gap-2 text-sm opacity-90"><Wallet className="h-4 w-4" /> {role === "admin" ? "Total Pendapatan Hari Ini" : "Belanja Saya Hari Ini"}</div>
        <p className="mt-1 text-3xl font-extrabold">{rupiah(data?.pendapatan ?? 0)}</p>
      </div>
      <div className="grid grid-cols-2 gap-3">
        {cards.map((c) => (
          <div key={c.label} className="shadow-card rounded-2xl bg-card p-4">
            <div className={`mb-3 grid h-10 w-10 place-items-center rounded-xl ${c.tone}`}><c.icon className="h-5 w-5" /></div>
            <p className="text-2xl font-extrabold">{c.value}</p>
            <p className="text-xs text-muted-foreground">{c.label}</p>
          </div>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Button asChild className="h-11"><Link to="/produk">Lihat Produk</Link></Button>
        <Button asChild variant="accent" className="h-11"><Link to="/pesanan">Buat Pesanan</Link></Button>
      </div>
    </div>
  );
}
