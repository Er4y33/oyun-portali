import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import Link from "next/link";
import "./globals.css";
import TemaSaglayici from "./components/TemaSaglayici";
import { TEMA_ANAHTARI } from "@/lib/tema";
import TemaButonu from "./components/TemaButonu";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Oyun Portalı",
  description: "Web Programlama dersi haftalık uygulamaları: küçük tarayıcı oyunları",
};

const MENU = [
  { href: "/", ad: "Ana Sayfa" },
  { href: "/oyunlar", ad: "Oyunlar" },
  { href: "/liderlik", ad: "Liderlik" },
  { href: "/blog", ad: "Blog" },
  { href: "/hakkinda", ad: "Hakkında" },
];

/**
 * Sayfa çizilmeden önce çalışan küçük betik: kayıtlı tema "koyu" ise <html>'e "dark" sınıfını ekler.
 * Böylece koyu temayı seçen kullanıcı sayfayı yenilediğinde ekran bir an beyaz görünmez.
 * (Next.js rehberi: node_modules/next/dist/docs/01-app/02-guides/preventing-flash-before-hydration.md)
 */
const temaBetigi = `(function(){try{if(localStorage.getItem("${TEMA_ANAHTARI}")==="koyu")document.documentElement.classList.add("dark")}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: tema betiği ve tarayıcı eklentileri <html> etiketini değiştirebiliyor
    // (ör. "dark" sınıfı, crxlauncher öznitelikleri). Bu beklenen fark için uyarıyı yalnızca bu etikette kapatır.
    <html
      suppressHydrationWarning
      lang="tr"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* suppressHydrationWarning: tarayıcı eklentileri (ör. reklam engelleyiciler) <head>'e kendi betiklerini ekleyebiliyor;
            React bu betiği onlarla karşılaştırıp yanlış alarm vermesin. Betik zaten sayfa yüklenirken bir kez çalışır. */}
        <script suppressHydrationWarning dangerouslySetInnerHTML={{ __html: temaBetigi }} />
      </head>
      <body className="flex min-h-full flex-col bg-white text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
        <TemaSaglayici>
          {/* Ortak menü (flex): logo solda, bağlantılar sağda. Dar ekranda alt satıra kayar (flex-wrap). */}
          <header className="border-b border-zinc-200 dark:border-zinc-800">
            <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-4 sm:px-6">
              <Link href="/" className="text-lg font-bold tracking-tight">
                🎮 Oyun Portalı
              </Link>
              <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm font-medium sm:gap-x-6">
                {MENU.map((oge) => (
                  <Link
                    key={oge.href}
                    href={oge.href}
                    className="text-zinc-600 transition hover:text-indigo-600 dark:text-zinc-400 dark:hover:text-indigo-400"
                  >
                    {oge.ad}
                  </Link>
                ))}
                <TemaButonu />
              </div>
            </nav>
          </header>
          {children}
        </TemaSaglayici>
      </body>
    </html>
  );
}
