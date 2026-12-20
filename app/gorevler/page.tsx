import Link from "next/link";
import { gorevleriListele } from "@/lib/gorevler";

// Görev listesi (11. hafta): veri kendi API'sine fetch atılmadan doğrudan veri katmanından alınır.
export default async function GorevlerSayfasi() {
  const gorevler = await gorevleriListele();

  return (
    <main className="p-6 space-y-4 max-w-xl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Görevler</h1>
        <Link href="/gorevler/yeni" className="text-blue-600 dark:text-blue-400">
          + Yeni görev
        </Link>
      </div>
      <ul className="space-y-2">
        {gorevler.map((g) => (
          <li key={g.id} className="p-3 rounded-lg border border-zinc-200 dark:border-zinc-800">
            <div className="font-semibold">{g.baslik}</div>
            <div className="text-sm text-zinc-500 dark:text-zinc-400">
              {g.zorluk} · {g.xp} XP {g.aktif ? "" : "· pasif"}
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
