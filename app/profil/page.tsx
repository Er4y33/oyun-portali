import { Suspense } from "react";
import { girisGerekli } from "@/lib/dal";
import { kullanicininTamamladiklari } from "@/lib/tamamlamalar";
import { cikisYap } from "../hesap/actions";

/**
 * Profil (12. hafta). cacheComponents açık olduğu için oturum (çerez) okuyan kısım <Suspense> içinde:
 * çerez isteğe özeldir, derlemede hazırlanan statik kabuğa giremez (Next.js 16: authentication-with-cache-components).
 */
export default function ProfilSayfasi() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-4 p-6">
      <Suspense fallback={<p className="text-zinc-500">Yükleniyor…</p>}>
        <Profil />
      </Suspense>
    </main>
  );
}

async function Profil() {
  const kullanici = await girisGerekli(); // proxy olsa da olmasa da kontrol burada
  const { liste, toplamXp } = await kullanicininTamamladiklari(kullanici.id);

  return (
    <>
      <h1 className="text-2xl font-bold">Merhaba, {kullanici.ad}</h1>
      <p>
        Rolün: <b>{kullanici.rol === "yonetici" ? "Yönetici" : "Oyuncu"}</b>
      </p>

      {/* Ödev: tamamlanan görevler ve toplam XP */}
      <section className="space-y-2">
        <h2 className="text-lg font-semibold">
          Tamamladığın görevler · <span className="text-indigo-600 dark:text-indigo-400">{toplamXp} XP</span>
        </h2>
        {liste.length === 0 ? (
          <p className="text-sm text-zinc-500">Henüz görev tamamlamadın.</p>
        ) : (
          <ul className="space-y-2">
            {liste.map((t) => (
              <li key={t.gorevId} className="flex justify-between rounded-lg border border-zinc-200 p-3 dark:border-zinc-800">
                <span>{t.baslik}</span>
                <span className="text-sm text-zinc-500">+{t.xp} XP</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      <form action={cikisYap}>
        <button className="rounded-full border border-zinc-300 px-4 py-2 text-sm dark:border-zinc-700">Çıkış yap</button>
      </form>
    </>
  );
}
