import LaporanAdminClient from "@/components/admin/LaporanAdminClient";

export const metadata = {
  title: "Laporan - Panel Admin Rahmat Group",
};

export const dynamic = "force-dynamic";

export default function LaporanAdminPage() {
  return <LaporanAdminClient />;
}
