import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useState, type FormEvent } from "react";
import { Pencil, Plus, Search, Trash2, ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { KATEGORI, rupiah, signedPhotoUrls } from "@/lib/warung";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { ConfirmDelete } from "@/components/ConfirmDelete";

export const Route = createFileRoute("/_authenticated/produk")({
  head: () => ({ meta: [{ title: "Produk — WarungKu Banjarmasin" }, { name: "description", content: "Daftar produk warung." }, { property: "og:title", content: "Produk — WarungKu" }, { property: "og:description", content: "Daftar produk warung." }] }),
  component: ProdukPage,
});

type Produk = { id: string; nama_produk: string; harga: number; stok: number; kategori: string; foto: string | null };
const empty = { nama_produk: "", harga: "", stok: "", kategori: "Sembako" };

function ProdukPage() {
  const { role } = Route.useRouteContext();
  const isAdmin = role === "admin";
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [kat, setKat] = useState("Semua");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Produk | null>(null);
  const [form, setForm] = useState(empty);
  const [file, setFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [toDelete, setToDelete] = useState<Produk | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["products"],
    queryFn: async () => {
      const { data, error } = await supabase.from("products").select("*").order("nama_produk");
      if (error) throw error;
      const urls = await signedPhotoUrls(data.map((d) => d.foto));
      return { list: data as Produk[], urls };
    },
  });

  const list = (data?.list ?? []).filter((p) =>
    p.nama_produk.toLowerCase().includes(q.toLowerCase()) && (kat === "Semua" || p.kategori === kat));

  const openForm = (p?: Produk) => {
    setEditing(p ?? null);
    setForm(p ? { nama_produk: p.nama_produk, harga: String(p.harga), stok: String(p.stok), kategori: p.kategori } : empty);
    setFile(null);
    setOpen(true);
  };

  const save = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      let foto = editing?.foto ?? null;
      if (file) {
        const path = `${crypto.randomUUID()}.${file.name.split(".").pop()}`;
        const { error } = await supabase.storage.from("produk").upload(path, file);
        if (error) throw error;
        foto = path;
      }
      const row = { nama_produk: form.nama_produk.trim(), harga: Number(form.harga), stok: Number(form.stok), kategori: form.kategori, foto };
      const { error } = editing
        ? await supabase.from("products").update(row).eq("id", editing.id)
        : await supabase.from("products").insert(row);
      if (error) throw error;
      toast.success(editing ? "Produk berhasil diperbarui" : "Produk berhasil ditambahkan");
      setOpen(false);
      qc.invalidateQueries();
    } catch (err) {
      toast.error("Gagal menyimpan: " + (err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!toDelete) return;
    const { error } = await supabase.from("products").delete().eq("id", toDelete.id);
    if (error) { toast.error("Gagal menghapus: " + error.message); return; }
    if (toDelete.foto) await supabase.storage.from("produk").remove([toDelete.foto]);
    toast.success("Produk berhasil dihapus");
    setToDelete(null);
    qc.invalidateQueries();
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Produk</h1>
        {isAdmin && <Button variant="accent" onClick={() => openForm()}><Plus /> Tambah</Button>}
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input className="h-11 pl-9" placeholder="Cari produk..." value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        {["Semua", ...KATEGORI].map((k) => (
          <button key={k} onClick={() => setKat(k)}
            className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold ${kat === k ? "border-primary bg-primary text-primary-foreground" : "bg-card text-muted-foreground"}`}>{k}</button>
        ))}
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">Memuat...</p> : list.length === 0 ? (
        <div className="rounded-2xl border border-dashed p-8 text-center text-sm text-muted-foreground">
          {data?.list.length ? "Produk tidak ditemukan." : isAdmin ? "Belum ada produk. Tekan “Tambah” untuk menambahkan." : "Belum ada produk."}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          {list.map((p) => (
            <div key={p.id} className="shadow-card overflow-hidden rounded-2xl bg-card">
              <div className="grid aspect-square place-items-center bg-muted">
                {p.foto && data?.urls[p.foto] ? <img src={data.urls[p.foto]} alt={p.nama_produk} className="h-full w-full object-cover" /> : <ImageIcon className="h-8 w-8 text-muted-foreground" />}
              </div>
              <div className="space-y-1 p-3">
                <span className="rounded-full bg-accent-soft px-2 py-0.5 text-[10px] font-bold text-accent">{p.kategori}</span>
                <p className="line-clamp-2 text-sm font-bold">{p.nama_produk}</p>
                <p className="text-sm font-extrabold text-primary">{rupiah(p.harga)}</p>
                <p className="text-xs text-muted-foreground">Stok: {p.stok}</p>
                {isAdmin && (
                  <div className="flex gap-2 pt-1">
                    <Button size="sm" variant="outline" className="flex-1" onClick={() => openForm(p)}><Pencil /> Edit</Button>
                    <Button size="sm" variant="destructive" onClick={() => setToDelete(p)} aria-label="Hapus"><Trash2 /></Button>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader><DialogTitle>{editing ? "Edit Produk" : "Tambah Produk"}</DialogTitle></DialogHeader>
          <form onSubmit={save} className="space-y-3">
            <div className="space-y-1.5"><Label>Nama Produk</Label><Input required value={form.nama_produk} onChange={(e) => setForm({ ...form, nama_produk: e.target.value })} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5"><Label>Harga (Rp)</Label><Input required type="number" min={0} value={form.harga} onChange={(e) => setForm({ ...form, harga: e.target.value })} /></div>
              <div className="space-y-1.5"><Label>Stok</Label><Input required type="number" min={0} value={form.stok} onChange={(e) => setForm({ ...form, stok: e.target.value })} /></div>
            </div>
            <div className="space-y-1.5"><Label>Kategori</Label>
              <select className="h-9 w-full rounded-md border bg-background px-3 text-sm" value={form.kategori} onChange={(e) => setForm({ ...form, kategori: e.target.value })}>
                {KATEGORI.map((k) => <option key={k}>{k}</option>)}
              </select>
            </div>
            <div className="space-y-1.5"><Label>Foto Produk</Label><Input type="file" accept="image/*" onChange={(e) => setFile(e.target.files?.[0] ?? null)} /></div>
            <Button type="submit" className="h-11 w-full" disabled={saving}>{saving ? "Menyimpan..." : "Simpan"}</Button>
          </form>
        </DialogContent>
      </Dialog>
      <ConfirmDelete open={!!toDelete} onCancel={() => setToDelete(null)} onConfirm={remove}
        text={`Produk “${toDelete?.nama_produk}” akan dihapus permanen.`} />
    </div>
  );
}
