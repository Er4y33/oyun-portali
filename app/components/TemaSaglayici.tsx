"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { TEMA_ANAHTARI } from "@/lib/tema";

/** Temanın alabileceği iki değer */
export type Tema = "acik" | "koyu";

const TemaContext = createContext<{ tema: Tema; degistir: () => void } | null>(null);

/**
 * Tema sağlayıcısı (4. haftanın Context konusu): tema bilgisini bütün sayfalara dağıtır.
 * Tema değişince <html> etiketine "dark" sınıfı eklenir ya da çıkarılır; Tailwind'in dark: sınıfları buna bakar.
 *
 * İlk değer (lazy initializer): Sunucuda tarayıcı yoktur, varsayılan "acik" kullanılır.
 * Tarayıcıda ise app/layout.tsx'teki küçük betik sayfa çizilmeden önce kayıtlı temayı <html>'e yazmıştır;
 * ilk değer oradan okunur, böylece yenilemede ekran bir an beyaz yanıp sönmez.
 */
export default function TemaSaglayici({ children }: { children: React.ReactNode }) {
  const [tema, setTema] = useState<Tema>(() => {
    if (typeof window === "undefined") return "acik";
    return document.documentElement.classList.contains("dark") ? "koyu" : "acik";
  });

  // Tema her değiştiğinde: <html>'deki "dark" sınıfını güncelle ve tercihi sakla
  useEffect(() => {
    document.documentElement.classList.toggle("dark", tema === "koyu");
    try {
      localStorage.setItem(TEMA_ANAHTARI, tema);
    } catch {
      // Gizli sekme gibi durumlarda localStorage kapalı olabilir; tema yine çalışır, yalnızca hatırlanmaz.
    }
  }, [tema]);

  const degistir = () => setTema((onceki) => (onceki === "acik" ? "koyu" : "acik"));

  return <TemaContext.Provider value={{ tema, degistir }}>{children}</TemaContext.Provider>;
}

/** Bileşenlerin temayı kolayca okuması için yardımcı hook */
export function useTema() {
  const ctx = useContext(TemaContext);
  if (!ctx) throw new Error("useTema, TemaSaglayici içinde kullanılmalı");
  return ctx;
}
