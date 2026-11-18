import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "BukuKu Banjarmasin — Toko Buku" },
      { name: "description", content: "Katalog buku, kasir, dan laporan penjualan BukuKu Banjarmasin." },
      { property: "og:title", content: "BukuKu Banjarmasin" },
      { property: "og:description", content: "Katalog buku, kasir, dan laporan penjualan BukuKu Banjarmasin." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    throw redirect({ to: data.user ? "/dashboard" : "/auth" });
  },
});
