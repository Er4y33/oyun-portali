import Link from "next/link";
import type { Oyun } from "@/lib/oyunlar";
import { BegeniButonu } from "./BegeniButonu";

/**
 * Oyun kartı: kart stili tek yerde (padding, arka plan, köşe, gölge, hover, koyu tema).
 * Ana sayfa ve /oyunlar aynı bileşeni kullanır; tasarımı değiştirmek için yalnızca bu dosya düzenlenir.
 * Sunucu bileşenidir; içindeki BegeniButonu tıklamaya tepki verdiği için istemci bileşenidir.
 */
export default function OyunKarti({ oyun }: { oyun: Oyun }) {
  const hazir = oyun.durum === "hazir";

  return (
    <article className="flex h-full flex-col rounded-2xl border border-zinc-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:shadow-lg dark:border-zinc-800 dark:bg-zinc-900">
      <div className="flex items-start justify-between">
        <span className="text-4xl">{oyun.emoji}</span>
        <span
          className={
            hazir
              ? "rounded-full bg-green-100 px-2.5 py-0.5 text-xs font-semibold text-green-700 dark:bg-green-900/40 dark:text-green-400"
              : "rounded-full bg-zinc-100 px-2.5 py-0.5 text-xs font-semibold text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400"
          }
        >
          {hazir ? "Hazır" : "Yakında"}
        </span>
      </div>
      <h2 className="mt-3 text-lg font-semibold text-zinc-900 dark:text-white">
        {/* Başlık detay sayfasına gider; kartın tamamı bağlantı değil, çünkü içinde beğeni düğmesi var */}
        <Link href={`/oyunlar/${oyun.id}`} className="hover:text-indigo-600 dark:hover:text-indigo-400">
          {oyun.ad}
        </Link>
      </h2>
      <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">Tür: {oyun.tur}</p>
      <p className="mt-2 flex-1 text-sm text-zinc-600 dark:text-zinc-400">{oyun.aciklama}</p>
      <div className="mt-4">
        <BegeniButonu />
      </div>
    </article>
  );
}
