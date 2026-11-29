import type { Metadata } from "next";
import OyunKarti from "../components/OyunKarti";
import OyunEkleFormu from "./OyunEkleFormu";
import { oyunlariGetir } from "@/lib/oyunlar";

export const metadata: Metadata = { title: "Oyunlar | Oyun Portalı" };

/**
 * /oyunlar sayfası (async sunucu bileşeni): veriyi await ile doğrudan veri katmanından alır.
 * Kendi API'sini fetch("/api/oyunlar") ile çağırmaz; sunucu zaten verinin yanında.
 * Mobile-first ızgara: telefonda 1, md: (≥768px) 2, lg: (≥1024px) 3 sütun.
 */
export default async function OyunlarSayfasi() {
  const oyunlar = await oyunlariGetir();

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Oyunlar</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Portaldaki {oyunlar.length} oyun. Oynanabilir olanlar &quot;Hazır&quot; etiketiyle işaretli.</p>

      <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {oyunlar.map((oyun) => (
          <li key={oyun.id}>
            <OyunKarti oyun={oyun} />
          </li>
        ))}
      </ul>

      <section className="mt-12">
        <OyunEkleFormu />
      </section>
    </main>
  );
}
