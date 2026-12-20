import { Suspense } from "react";
import { redirect } from "next/navigation";
import { girisGerekli } from "@/lib/dal";
import GorevFormu from "./GorevFormu";

/**
 * Yeni görev sayfası (12. hafta): yalnızca yönetici. Oyuncu görev listesine geri gönderilir.
 * Oturum okuyan kısım <Suspense> içinde (cacheComponents: çerez isteğe özeldir).
 */
export default function YeniGorevSayfasi() {
  return (
    <main className="p-6 space-y-4">
      <h1 className="text-2xl font-bold">Yeni görev</h1>
      <Suspense fallback={<p className="text-zinc-500">Yükleniyor…</p>}>
        <YoneticiFormu />
      </Suspense>
    </main>
  );
}

async function YoneticiFormu() {
  const kullanici = await girisGerekli();
  if (kullanici.rol !== "yonetici") redirect("/gorevler");
  return <GorevFormu />;
}
