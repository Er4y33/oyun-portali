"use client";

import { useActionState } from "react";
import type { FormDurumu } from "./actions";

type Props = {
  eylem: (onceki: FormDurumu, formData: FormData) => Promise<FormDurumu>;
  baslangic?: Record<string, string>; // düzenlemede görevin mevcut değerleri
  dugme: string;
};

/**
 * Görev formu (11. hafta). 13. haftadan beri "yeni görev" ve "görevi düzenle" aynı formu kullanır; eylem prop olarak gelir.
 * useActionState üç şey döndürür: güncel durum, forma verilecek eylem ve
 * eylem sürerken true olan "bekliyor" bayrağı. Hata varsa her alanın altında kendi mesajı görünür,
 * yazılanlar defaultValue ile geri yazıldığı için kaybolmaz.
 */
export default function GorevFormu({ eylem, baslangic, dugme }: Props) {
  const [durum, formAction, bekliyor] = useActionState(eylem, { degerler: baslangic });
  const h = durum.hatalar;
  const d = durum.degerler;

  return (
    <form action={formAction} className="grid gap-3 max-w-md">
      <label className="grid gap-1">
        Başlık
        <input name="baslik" defaultValue={d?.baslik} className="border border-zinc-300 p-2 rounded dark:bg-zinc-900 dark:border-zinc-700" />
        {h?.baslik && <span className="text-sm text-red-600 dark:text-red-400">{h.baslik[0]}</span>}
      </label>
      <label className="grid gap-1">
        Açıklama
        <textarea name="aciklama" defaultValue={d?.aciklama} className="border border-zinc-300 p-2 rounded dark:bg-zinc-900 dark:border-zinc-700" />
        {h?.aciklama && <span className="text-sm text-red-600 dark:text-red-400">{h.aciklama[0]}</span>}
      </label>
      <label className="grid gap-1">
        XP
        <input name="xp" type="number" defaultValue={d?.xp} className="border border-zinc-300 p-2 rounded dark:bg-zinc-900 dark:border-zinc-700" />
        {h?.xp && <span className="text-sm text-red-600 dark:text-red-400">{h.xp[0]}</span>}
      </label>
      <label className="grid gap-1">
        Zorluk
        <select name="zorluk" defaultValue={d?.zorluk ?? "kolay"} className="border border-zinc-300 p-2 rounded dark:bg-zinc-900 dark:border-zinc-700">
          <option value="kolay">Kolay</option>
          <option value="orta">Orta</option>
          <option value="zor">Zor</option>
        </select>
        {h?.zorluk && <span className="text-sm text-red-600 dark:text-red-400">{h.zorluk[0]}</span>}
      </label>
      <label className="flex items-center gap-2">
        <input name="aktif" type="checkbox" defaultChecked={(d?.aktif ?? "on") === "on"} /> Aktif
      </label>
      {durum.mesaj && <p className="text-sm text-red-600 dark:text-red-400">{durum.mesaj}</p>}
      <button disabled={bekliyor} className="bg-blue-600 text-white p-2 rounded disabled:opacity-50">
        {bekliyor ? "Kaydediliyor…" : dugme}
      </button>
    </form>
  );
}
