import "bootstrap/dist/css/bootstrap.min.css";
import "bootstrap-icons/font/bootstrap-icons.css";
import "./style.css";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata = {
  title: "Rahmat Group - Produsen Peci & Songkok Berkualitas",
  description: "Produsen peci dan songkok berkualitas tinggi dengan sentuhan tradisi dan bahan premium.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="id">
      <body className="d-flex flex-column min-vh-100">
        <ThemeProvider>{children}</ThemeProvider>
      </body>
    </html>
  );
}
