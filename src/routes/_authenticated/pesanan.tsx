import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { CheckCircle2, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { rupiah } from "@/lib/warung";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConfirmDelete } from "@/components/ConfirmDelete";

export const Route = createFileRoute("/_authenticated/pesanan")({
  head: () => ({ meta: [{ title: "Pesanan — WarungKu Banjarmasin" }, { name: "description", content: "Buat dan kelola pesanan warung." }, { property: "og:title", content: "Pesanan — WarungKu" }, { property: "og:description", content: "Buat dan kelola pesanan warung." }] }),
  component: PesananPage,
});

type Order = { id: string; nama_pembeli: string; nama_produk: string; jumlah: number; total_harga: number; tanggal: string; status: string };

function PesananPage() {
  const { role } = Route.useRouteContext();
  const isAdmin = role === "admin";
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nama_pembeli: "", produkId: "", jumlah: "1" });
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Order | null>(null);
  const [filter, setFilter] = useState("Semua");

  const orders = useQuery({
    queryKey: ["orders"],
    queryFn: async () => {
      const { data, error } = await supabase.from("orders").select("*").order("tanggal", { ascending: false });
      if (error) throw error;
      return data as Order[];
    },
  });
  const products = useQuery({
    queryKey: ["products-lite"],
    queryFn: async () => (await supabase.from("products").select("id,nama_produk,harga,stok").order("nama_produk")).data ?? [],
  });

  const selected = products.data?.find((p) => p.id === form.produkId);
  const total = selected ? Number(selected.harga) * Number(form.jumlah || 0) : 0;

  const create = async (e: FormEvent) => {
    e.preventDefault();
    if (!selected) { toast.error("Pilih produk terlebih dahulu"); return; }
    const jumlah = Number(form.jumlah);
    if (jumlah < 1) { toast.error("Jumlah minimal 1"); return; }
    if (jumlah > selected.stok) { toast.error(`Stok tidak cukup (tersisa ${selected.stok})`); return; }
    setSaving(true);
    const { error } = await supabase.from("orders").insert({
      nama_pembeli: form.nama_pembeli.trim(), nama_produk: selected.nama_produk, jumlah, total_harga: total, status: "Baru",
    });
    if (!error && isAdmin) await supabase.from("products").update({ stok: selected.stok - jumlah }).eq("id", selected.id);
    setSaving(false);
    if (error) { toast.error("Gagal membuat pesanan: " + error.message); return; }
    toast.success("Pesanan berhasil dibuat");
    setOpen(false);
    setForm({ nama_pembeli: "", produkId: "", jumlah: "1" });
    qc.invalidateQueries();
  };

  const selesai = async (o: Order) => {
    const { error } = await supabase.from("orders").update({ status: "Selesai" }).eq("id", o.id);
    if (error) { toast.error("Gagal: " + error.message); return; }
    toast.success("Pesanan ditandai Selesai");
    qc.invalidateQueries();
  };

  const remove = async () => {
    if (!toDelete) return;
    const { error } = await supabase.from("orders").delete().eq("id", toDelete.id);
    if (error) { toast.error("Gagal menghapus: " + error.message); return; }
    toast.success("Pesanan berhasil dihapus");
    setToDelete(null);
    qc.invalidateQueries();
  };

  const list = (orders.data ?? []).filter((o) => filter === "Semua" || o.status === filter);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">{isAdmin ? "Semua Pesanan" : "Pesanan Saya"}</h1>
        <Button variant="accent" onClick={() => setOpen(true)}><Plus /> Buat</Button>
      </div>
      <div className="flex gap-2">
        {["Semua", "Baru", "Selesai"].map((s) => (
          <button key={s} onClick={() => setFilter(s)} className={`rounded-full border px-3 py-1.5 text-xs font-semibold ${filter === s ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}>{s}</button>
        ))}
      </div>
      {orders.isLoading ? <p className="text-sm text-muted-foreground">Memuat...</p> : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">Belum ada pesanan.</div>
      ) : (
        <div className="space-y-3">
          {list.map((o) => (
            <div key={o.id} className="shadow-card rounded-2xl bg-card p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-bold">{o.nama_produk} <span className="text-muted-foreground">×{o.jumlah}</span></p>
                  <p className="text-xs text-muted-foreground">{o.nama_pembeli} · {new Date(o.tanggal).toLocaleString("id-ID", { dateStyle: "medium", timeStyle: "short" })}</p>
                </div>
                <span className={`rounded-full px-2.5 py-1 text-[11px] font-bold ${o.status === "Selesai" ? "bg-secondary text-primary" : "bg-accent-soft text-accent"}`}>{o.status}</span>
              </div>
              <div className="mt-3 flex items-center justify-between">
                <p className="text-lg font-extrabold text-primary">{rupiah(o.total_harga)}</p>
                {isAdmin && (
                  <div className="flex gap-2">
                    {o.status === "Baru" && <Button size="sm" onClick={() => selesai(o)}><CheckCircle2 /> Selesai</Button>}
                    <Button size="sm" variant="destructive" onClick={() => setToDelete(o)} aria-label="Hapus"><Trash2 /></Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>Buat Pesanan</DialogTitle></DialogHeader>
          <form onSubmit={create} className="space-y-3">
            <div className="space-y-1.5"><Label>Nama Pembeli</Label><Input required value={form.nama_pembeli} onChange={(e) => setForm({ ...form, nama_pembeli: e.target.value })} /></div>
            <div className="space-y-1.5"><Label>Produk</Label>
              <select required className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={form.produkId} onChange={(e) => setForm({ ...form, produkId: e.target.value })}>
                <option value="">— Pilih produk —</option>
                {products.data?.map((p) => <option key={p.id} value={p.id} disabled={p.stok < 1}>{p.nama_produk} · {rupiah(Number(p.harga))} (stok {p.stok})</option>)}
              </select>
            </div>
            <div className="space-y-1.5"><Label>Jumlah</Label><Input required type="number" min={1} value={form.jumlah} onChange={(e) => setForm({ ...form, jumlah: e.target.value })} /></div>
            <div className="flex items-center justify-between rounded-xl bg-secondary p-3">
              <span className="text-sm font-semibold">Total Harga</span>
              <span className="text-lg font-extrabold text-primary">{rupiah(total)}</span>
            </div>
            <Button type="submit" variant="accent" className="h-11 w-full" disabled={saving}>{saving ? "Menyimpan..." : "Simpan Pesanan"}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!toDelete} onCancel={() => setToDelete(null)} onConfirm={remove}
        text={`Pesanan “${toDelete?.nama_produk}” dari ${toDelete?.nama_pembeli} akan dihapus permanen.`} />
    </div>
  );
}
