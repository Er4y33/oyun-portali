import type { Metadata } from "next";
import OyunKarti from "../components/OyunKarti";
import { OYUNLAR } from "@/lib/oyunlar";

export const metadata: Metadata = { title: "Oyunlar | Oyun Portalı" };

/**
 * /oyunlar sayfası (sunucu bileşeni): responsive oyun ızgarası.
 * Mobile-first: öneksiz grid-cols-1 telefonda tek sütun; md: (≥768px) 2, lg: (≥1024px) 3 sütun.
 */
export default function OyunlarSayfasi() {
  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10 sm:px-6">
      <h1 className="text-3xl font-bold tracking-tight">Oyunlar</h1>
      <p className="mt-2 text-zinc-600 dark:text-zinc-400">Portaldaki {OYUNLAR.length} oyun. Oynanabilir olanlar &quot;Hazır&quot; etiketiyle işaretli.</p>

      <ul className="mt-8 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {OYUNLAR.map((oyun) => (
          <li key={oyun.ad}>
            <OyunKarti oyun={oyun} />
          </li>
        ))}
      </ul>
    </main>
  );
}
