import { ambilPengaturan } from "@/lib/data";
import PengaturanAdminClient from "@/components/admin/PengaturanAdminClient";

export const metadata = {
  title: "Pengaturan - Panel Admin Rahmat Group",
};

export const dynamic = "force-dynamic";

export default async function PengaturanAdminPage() {
  const pengaturan = await ambilPengaturan();
  return <PengaturanAdminClient pengaturanAwal={pengaturan} />;
}
