import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, type FormEvent } from "react";
import { BookOpen } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/auth")({
  head: () => ({
    meta: [
      { title: "Masuk — BukuKu Banjarmasin" },
      { name: "description", content: "Masuk atau daftar akun BukuKu Banjarmasin." },
      { property: "og:title", content: "Masuk — BukuKu Banjarmasin" },
      { property: "og:description", content: "Masuk atau daftar akun BukuKu Banjarmasin." },
      { property: "og:type", content: "website" }, { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [mode, setMode] = useState<"masuk" | "daftar">("masuk");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (password.length < 6) { toast.error("Kata sandi minimal 6 karakter"); return; }
    setLoading(true);
    const { error } = mode === "masuk"
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: window.location.origin } });
    setLoading(false);
    if (error) { toast.error(error.message === "Invalid login credentials" ? "Email atau kata sandi salah" : /weak|guess/i.test(error.message) ? "Kata sandi terlalu mudah ditebak, gunakan yang lebih kuat" : /registered/i.test(error.message) ? "Email sudah terdaftar, silakan masuk" : error.message); return; }
    toast.success(mode === "masuk" ? "Berhasil masuk" : "Pendaftaran berhasil, selamat datang!");
    navigate({ to: "/dashboard" });
  };

  return (
    <div className="mx-auto flex min-h-screen max-w-lg flex-col">
      <div className="bg-primary-deep rounded-b-lg px-6 pb-12 pt-14 text-primary-foreground">
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-lg bg-accent"><BookOpen className="h-7 w-7" /></div>
        <h1 className="text-3xl font-extrabold">BukuKu<br />Banjarmasin</h1>
        <p className="mt-2 text-sm opacity-85">Ruang untuk buku, cerita, dan inspirasi.</p>
      </div>
      <div className="-mt-6 px-4">
        <div className="shadow-card rounded-lg bg-card p-5">
          <div className="mb-5 grid grid-cols-2 rounded-xl bg-muted p-1">
            {(["masuk", "daftar"] as const).map((m) => (
              <Button variant="ghost" key={m} onClick={() => setMode(m)} type="button"
                className={`rounded-lg py-2 text-sm font-bold ${mode === m ? "bg-card text-primary shadow" : "text-muted-foreground"}`}>
                {m === "masuk" ? "Masuk" : "Daftar"}
              </Button>
            ))}
          </div>
          <form onSubmit={submit} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="email">Email</Label>
              <Input id="email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pw">Kata Sandi</Label>
              <Input id="pw" type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 6 karakter" />
            </div>
            <Button type="submit" variant={mode === "masuk" ? "default" : "accent"} className="h-11 w-full text-base" disabled={loading}>
              {loading ? "Memproses..." : mode === "masuk" ? "Masuk" : "Daftar Sekarang"}
            </Button>
          </form>
          <div className="mt-5 space-y-2 border-t pt-4">
            <p className="text-xs font-semibold text-muted-foreground">Akun untuk mencoba (klik untuk isi otomatis):</p>
            {[{ l: "Login sebagai Admin", e: "adminwarungku@gmail.com", p: "adminwarungku123" }, { l: "Login sebagai User", e: "userwarungku@gmail.com", p: "userwarungku123" }].map((a) => (
              <button key={a.e} type="button" onClick={() => { setMode("masuk"); setEmail(a.e); setPassword(a.p); }} className="w-full rounded-md border bg-muted/50 p-3 text-left text-sm">
                <p className="font-bold text-primary">{a.l}</p>
                <p className="text-xs text-muted-foreground">Email: {a.e}</p>
                <p className="text-xs text-muted-foreground">Kata sandi: {a.p}</p>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
