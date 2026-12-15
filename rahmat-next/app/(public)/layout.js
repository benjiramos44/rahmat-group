import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/CartProvider";
import { PengaturanProvider } from "@/components/PengaturanProvider";
import { ambilPengaturan } from "@/lib/data";

export const dynamic = "force-dynamic";

export default async function PublicLayout({ children }) {
  const pengaturan = await ambilPengaturan();

  return (
    <PengaturanProvider pengaturan={pengaturan}>
      <CartProvider>
        <Navbar />
        <main className="flex-grow-1 bg-white text-dark">
          {children}
        </main>
        <Footer pengaturan={pengaturan} />
      </CartProvider>
    </PengaturanProvider>
  );
}
