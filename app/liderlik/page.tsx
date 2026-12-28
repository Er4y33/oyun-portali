import type { Metadata } from "next";
import { Suspense } from "react";
import { girisGerekli } from "@/lib/dal";
import { liderlikTablosu } from "@/lib/tamamlama";

export const metadata: Metadata = { title: "Liderlik | Oyun Portalı" };

/** Liderlik tablosu (13. hafta ödevi). Kullanıcı adları React ile basılır: ada yazılan HTML çalışmaz, metin olarak görünür. */
export default function LiderlikSayfasi() {
  return (
    <main className="mx-auto w-full max-w-xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Liderlik tablosu</h1>
      <Suspense fallback={<p className="text-zinc-500">Yükleniyor…</p>}>
        <Siralama />
      </Suspense>
    </main>
  );
}

async function Siralama() {
  const ben = await girisGerekli();
  const oyuncular = await liderlikTablosu();
  if (oyuncular.length === 0) return <p className="text-zinc-500">Henüz görev tamamlayan yok.</p>;

  return (
    <table className="w-full text-left">
      <thead className="border-b border-zinc-200 text-sm dark:border-zinc-800">
        <tr>
          <th className="py-2 pr-3">Sıra</th>
          <th className="pr-3">Oyuncu</th>
          <th className="pr-3 text-right">Görev</th>
          <th className="text-right">XP</th>
        </tr>
      </thead>
      <tbody>
        {oyuncular.map((o, i) => (
          <tr key={o.id} className="border-b border-zinc-200 dark:border-zinc-800">
            <td className="py-2 pr-3">{i + 1}</td>
            <td className="pr-3 break-words">
              {o.ad}
              {o.id === ben.id && <span className="text-sm text-zinc-500 dark:text-zinc-400"> (sen)</span>}
            </td>
            <td className="pr-3 text-right">{o.gorevSayisi}</td>
            <td className="text-right font-semibold">{o.toplamXp}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
