"use client";

import { createContext, useContext, useEffect, useState } from "react";

const ThemeContext = createContext({
  tema: "terang",
  toggleTema: () => {},
});

export function ThemeProvider({ children }) {
  const [tema, setTema] = useState("terang");

  useEffect(() => {
    const tersimpan = localStorage.getItem("rahmat_tema");
    const awal = tersimpan === "gelap" ? "gelap" : "terang";
    setTema(awal);
    terapkanTema(awal);
  }, []);

  const terapkanTema = (nilai) => {
    const root = document.documentElement;
    root.setAttribute("data-tema", nilai);
    root.setAttribute("data-bs-theme", nilai === "gelap" ? "dark" : "light");
  };

  const toggleTema = () => {
    const baru = tema === "terang" ? "gelap" : "terang";
    setTema(baru);
    localStorage.setItem("rahmat_tema", baru);
    terapkanTema(baru);
  };

  return (
    <ThemeContext.Provider value={{ tema, toggleTema }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  return useContext(ThemeContext);
}
