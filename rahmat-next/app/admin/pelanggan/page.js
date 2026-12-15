import { buatSupabaseServer } from "@/lib/supabase/server";
import PelangganAdminClient from "@/components/admin/PelangganAdminClient";

export const metadata = {
  title: "Pelanggan - Panel Admin Rahmat Group",
};

export const dynamic = "force-dynamic";

export default async function PelangganAdminPage() {
  const supabase = buatSupabaseServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return <PelangganAdminClient currentUserId={user?.id || ""} />;
}
