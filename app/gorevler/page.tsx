import Link from "next/link";
import { gorevleriListele } from "@/lib/gorevler";
import { girisGerekli } from "@/lib/dal";
import { tamamlananGorevIdleri } from "@/lib/tamamlama";
import TamamlaDugmesi from "./TamamlaDugmesi";

/**
 * Görev listesi (11. hafta; 13. haftada giriş gerektirir ve "Tamamla" düğmesi eklendi).
 * Oturum ve veritabanı beklenirken aynı klasördeki loading.tsx gösterilir (Next.js sayfayı <Suspense> ile sarar).
 */
export default async function GorevlerSayfasi() {
  const kullanici = await girisGerekli(); // önce bu: ikinci sorgu kullanıcının id'sine ihtiyaç duyar

  // Birbirinden bağımsız iki sorgu: sırayla değil aynı anda
  const [gorevler, tamamlananlar] = await Promise.all([
    gorevleriListele({ aktif: true }),
    tamamlananGorevIdleri(kullanici.id),
  ]);

  return (
    <main className="max-w-xl space-y-4 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Görevler</h1>
        {kullanici.rol === "yonetici" && (
          <Link href="/yonetim" className="text-blue-600 dark:text-blue-400">
            Yönetim paneli
          </Link>
        )}
      </div>
      <ul className="space-y-2">
        {gorevler.map((g) => (
          <li
            key={g.id}
            className="flex items-center justify-between gap-4 rounded-lg border border-zinc-200 p-3 dark:border-zinc-800"
          >
            <div className="min-w-0">
              <div className="font-semibold break-words">{g.baslik}</div>
              <div className="text-sm text-zinc-500 dark:text-zinc-400">
                {g.zorluk} · {g.xp} XP
              </div>
            </div>
            <TamamlaDugmesi gorevId={g.id} tamamlandi={tamamlananlar.has(g.id)} />
          </li>
        ))}
      </ul>
    </main>
  );
}
