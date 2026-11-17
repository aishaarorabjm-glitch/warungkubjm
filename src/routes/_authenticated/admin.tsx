import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/warung";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: ({ context }) => {
    if (context.role !== "admin") {
      toast.error("Halaman ini khusus Pemilik Warung");
      throw redirect({ to: "/dashboard" });
    }
  },
  head: () => ({ meta: [{ title: "Admin & Laporan — WarungKu Banjarmasin" }, { name: "description", content: "Laporan penjualan untuk pemilik warung." }, { property: "og:title", content: "Admin — WarungKu" }, { property: "og:description", content: "Laporan penjualan warung." }] }),
  component: AdminPage,
});

const today = () => new Date().toISOString().slice(0, 10);

function AdminPage() {
  const [dari, setDari] = useState(today());
  const [sampai, setSampai] = useState(today());
  const { data = [] } = useQuery({
    queryKey: ["laporan", dari, sampai],
    queryFn: async () => {
      const start = new Date(dari + "T00:00:00").toISOString();
      const end = new Date(sampai + "T23:59:59.999").toISOString();
      const { data, error } = await supabase.from("orders").select("*").gte("tanggal", start).lte("tanggal", end).order("tanggal");
      if (error) throw error;
      return data;
    },
  });
  const total = data.reduce((s, o) => s + Number(o.total_harga), 0);

  const exportCsv = () => {
    if (!data.length) { toast.error("Tidak ada data untuk diekspor"); return; }
    const head = ["No", "Tanggal", "Nama Pembeli", "Nama Produk", "Jumlah", "Total Harga", "Status"];
    const rows = data.map((o, i) => [i + 1, new Date(o.tanggal).toLocaleString("id-ID"), o.nama_pembeli, o.nama_produk, o.jumlah, o.total_harga, o.status]);
    rows.push(["", "", "", "", "", total, "TOTAL"]);
    const csv = "\uFEFF" + [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(";")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv;charset=utf-8" }));
    a.download = `laporan-warungku-${dari}_${sampai}.csv`;
    a.click();
    toast.success("Laporan berhasil diekspor");
  };

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-extrabold">Laporan Penjualan</h1>
      <div className="shadow-card grid grid-cols-2 gap-3 rounded-2xl bg-card p-4">
        <div className="space-y-1.5"><Label>Dari</Label><Input type="date" value={dari} onChange={(e) => setDari(e.target.value)} /></div>
        <div className="space-y-1.5"><Label>Sampai</Label><Input type="date" value={sampai} onChange={(e) => setSampai(e.target.value)} /></div>
        <div className="col-span-2 flex items-center justify-between rounded-xl bg-secondary p-3">
          <span className="text-sm font-semibold">{data.length} pesanan</span>
          <span className="text-lg font-extrabold text-primary">{rupiah(total)}</span>
        </div>
        <Button variant="accent" className="col-span-2 h-11" onClick={exportCsv}><Download /> Export ke Tabel (Excel/CSV)</Button>
      </div>
      <div className="shadow-card overflow-x-auto rounded-2xl bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Tanggal</TableHead><TableHead>Pembeli</TableHead><TableHead>Produk</TableHead><TableHead>Jml</TableHead><TableHead>Total</TableHead><TableHead>Status</TableHead></TableRow></TableHeader>
          <TableBody>
            {data.length === 0 ? (
              <TableRow><TableCell colSpan={6} className="text-center text-muted-foreground">Tidak ada pesanan pada periode ini.</TableCell></TableRow>
            ) : data.map((o) => (
              <TableRow key={o.id}>
                <TableCell className="whitespace-nowrap">{new Date(o.tanggal).toLocaleDateString("id-ID")}</TableCell>
                <TableCell>{o.nama_pembeli}</TableCell>
                <TableCell>{o.nama_produk}</TableCell>
                <TableCell>{o.jumlah}</TableCell>
                <TableCell className="whitespace-nowrap">{rupiah(Number(o.total_harga))}</TableCell>
                <TableCell>{o.status}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
