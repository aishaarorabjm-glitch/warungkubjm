import { Link, useNavigate } from "@tanstack/react-router";
import { useQueryClient } from "@tanstack/react-query";
import type { ReactNode } from "react";
import { Home, Package, ShoppingCart, ShieldCheck, LogOut, Store } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export function AppShell({ role, email, children }: { role: string; email: string; children: ReactNode }) {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const logout = async () => {
    if (!confirm("Yakin ingin keluar?")) return;
    await qc.cancelQueries();
    qc.clear();
    await supabase.auth.signOut();
    toast.success("Berhasil keluar");
    navigate({ to: "/auth", replace: true });
  };
  const items = [
    { to: "/dashboard", label: "Beranda", icon: Home },
    { to: "/produk", label: "Produk", icon: Package },
    { to: "/pesanan", label: "Pesanan", icon: ShoppingCart },
    ...(role === "admin" ? [{ to: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ] as const;
  return (
    <div className="mx-auto min-h-screen max-w-md bg-background pb-24">
      <header className="bg-hero sticky top-0 z-20 flex items-center justify-between px-4 py-3 text-primary-foreground">
        <div className="flex items-center gap-2">
          <div className="grid h-9 w-9 place-items-center rounded-xl bg-accent"><Store className="h-5 w-5" /></div>
          <div>
            <p className="text-sm font-extrabold leading-tight">WarungKu Banjarmasin</p>
            <p className="text-[11px] opacity-80">{email} · {role === "admin" ? "Pemilik" : "Pelanggan"}</p>
          </div>
        </div>
        <button onClick={logout} aria-label="Keluar" className="rounded-lg p-2 hover:bg-primary-deep/40">
          <LogOut className="h-5 w-5" />
        </button>
      </header>
      <main className="p-4">{children}</main>
      <nav className="fixed inset-x-0 bottom-0 z-20 mx-auto flex max-w-md border-t bg-card">
        {items.map((it) => (
          <Link key={it.to} to={it.to} className="flex flex-1 flex-col items-center gap-0.5 py-2.5 text-[11px] font-semibold text-muted-foreground"
            activeProps={{ className: "text-primary" }}>
            <it.icon className="h-5 w-5" />
            {it.label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
