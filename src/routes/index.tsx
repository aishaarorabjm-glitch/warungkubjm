import { createFileRoute, redirect } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "WarungKu Banjarmasin — Kasir Warung" },
      { name: "description", content: "Kasir warung kelontong: produk, pesanan, dan laporan harian." },
      { property: "og:title", content: "WarungKu Banjarmasin" },
      { property: "og:description", content: "Kasir warung kelontong: produk, pesanan, dan laporan harian." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    throw redirect({ to: data.user ? "/dashboard" : "/auth" });
  },
});
