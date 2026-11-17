import { supabase } from "@/integrations/supabase/client";

export const KATEGORI = ["Sembako", "Minuman", "Makanan Ringan", "Bumbu Dapur", "Kebersihan", "Rokok", "Lainnya"];

export const rupiah = (n: number) =>
  new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n || 0);

export async function getRole(): Promise<"admin" | "user" | null> {
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: isAdmin } = await supabase.rpc("has_role", { _user_id: data.user.id, _role: "admin" });
  return isAdmin ? "admin" : "user";
}

export async function signedPhotoUrls(paths: (string | null)[]) {
  const valid = paths.filter((p): p is string => !!p);
  if (!valid.length) return {} as Record<string, string>;
  const { data } = await supabase.storage.from("produk").createSignedUrls(valid, 3600);
  const map: Record<string, string> = {};
  data?.forEach((d) => { if (d.path && d.signedUrl) map[d.path] = d.signedUrl; });
  return map;
}

export function startOfToday() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}
