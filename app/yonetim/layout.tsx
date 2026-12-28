import { Suspense } from "react";
import Link from "next/link";
import { yoneticiGerekli } from "@/lib/dal";
import Yukleniyor from "./loading";

/**
 * Yönetim düzeni (13. hafta): ortak menü ve yetki kontrolü.
 * Bu kontrol eylemleri korumaz: her Server Action ve her sayfa kendi yoneticiGerekli() çağrısını da yapar.
 * Oturum okuyan kısım <Suspense> içinde (cacheComponents: çerez isteğe özeldir).
 */
export default function YonetimDuzeni({ children }: { children: React.ReactNode }) {
  return (
    <div className="mx-auto w-full max-w-5xl space-y-6 p-6">
      <Suspense fallback={<Yukleniyor />}>
        <YoneticiAlani>{children}</YoneticiAlani>
      </Suspense>
    </div>
  );
}

async function YoneticiAlani({ children }: { children: React.ReactNode }) {
  const kullanici = await yoneticiGerekli();
  return (
    <>
      <nav className="flex flex-wrap gap-4 border-b border-zinc-200 pb-3 dark:border-zinc-800">
        <span className="font-bold">Yönetim</span>
        <Link href="/yonetim" className="text-blue-600 dark:text-blue-400">
          Görevler
        </Link>
        <Link href="/yonetim/kullanicilar" className="text-blue-600 dark:text-blue-400">
          Kullanıcılar
        </Link>
        <span className="ml-auto text-sm text-zinc-500 dark:text-zinc-400">{kullanici.ad}</span>
      </nav>
      {children}
    </>
  );
}
