import { buatSupabaseServer } from "@/lib/supabase/server";
import AdminShell from "@/components/admin/AdminShell";
import "./admin.css";

export const metadata = {
  title: "Panel Admin - Toko Songkok Rahmat Group",
};

export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }) {
  const supabase = buatSupabaseServer();
  const { count } = await supabase
    .from("pesanan")
    .select("id", { count: "exact", head: true })
    .eq("status", "baru");

  return <AdminShell jumlahPesananBaru={count || 0}>{children}</AdminShell>;
}
