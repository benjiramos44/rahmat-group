"use client";

import { useTheme } from "@/components/ThemeProvider";

export default function TombolTema({ className = "btn btn-sm btn-outline-light" }) {
  const { tema, toggleTema } = useTheme();
  const label = tema === "gelap" ? "Mode Terang" : "Mode Gelap";

  return (
    <button
      type="button"
      onClick={toggleTema}
      className={className}
      aria-label={label}
      title={label}
    >
      <i className={tema === "gelap" ? "bi bi-sun-fill" : "bi bi-moon-fill"}></i>
    </button>
  );
}
