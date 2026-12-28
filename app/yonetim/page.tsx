import Link from "next/link";
import { yoneticiGerekli } from "@/lib/dal";
import { gorevleriListele } from "@/lib/gorevler";
import { istatistikler } from "@/lib/tamamlama";
import { gorevDurumDegistir } from "./actions";
import SilDugmesi from "./SilDugmesi";

/** Yönetim paneli (13. hafta): özet sayılar ve görev tablosu */
export default async function YonetimSayfasi() {
  await yoneticiGerekli(); // düzen ve sayfa ayrı çizilir: veri çekilmeden önce burada da kontrol edilir

  // İki bağımsız sorgu aynı anda
  const [ist, gorevler] = await Promise.all([istatistikler(), gorevleriListele()]);
  const kartlar = [
    ["Kullanıcı", ist.oyuncu],
    ["Görev", ist.gorev],
    ["Tamamlama", ist.tamamlama],
    ["Dağıtılan XP", ist.dagitilanXp],
  ] as const;

  return (
    <main className="space-y-6">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {kartlar.map(([ad, deger]) => (
          <div key={ad} className="rounded-lg border border-zinc-200 p-4 dark:border-zinc-800">
            <div className="text-sm text-zinc-500 dark:text-zinc-400">{ad}</div>
            <div className="text-2xl font-bold">{deger}</div>
          </div>
        ))}
      </div>

      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold">Görevler</h1>
        <Link href="/gorevler/yeni" className="rounded bg-blue-600 px-3 py-1 text-white">
          + Yeni görev
        </Link>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="py-2 pr-3">Başlık</th>
              <th className="pr-3">Zorluk</th>
              <th className="pr-3">XP</th>
              <th className="pr-3">Durum</th>
              <th>
                <span className="sr-only">İşlemler</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {gorevler.map((g) => (
              <tr key={g.id} className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-3">{g.baslik}</td>
                <td className="pr-3">{g.zorluk}</td>
                <td className="pr-3">{g.xp}</td>
                <td className="pr-3">
                  {/* bind: id eyleme bağlanır */}
                  <form action={gorevDurumDegistir.bind(null, g.id)}>
                    <button
                      title={g.aktif ? "Pasif yap" : "Aktif yap"}
                      className={g.aktif ? "text-green-700 dark:text-green-400" : "text-zinc-500 dark:text-zinc-400"}
                    >
                      {g.aktif ? "Aktif" : "Pasif"}
                    </button>
                  </form>
                </td>
                <td className="py-2">
                  <div className="flex justify-end gap-3">
                    <Link href={`/yonetim/gorevler/${g.id}`} className="text-blue-600 dark:text-blue-400">
                      Düzenle
                    </Link>
                    <SilDugmesi gorevId={g.id} />
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
