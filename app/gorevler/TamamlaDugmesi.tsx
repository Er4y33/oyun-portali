"use client";

import { useActionState } from "react";
import { tamamla, type TamamlaDurumu } from "./actions";

/**
 * "Tamamla" düğmesi (13. hafta). bind: görev id'si eyleme bağlanır; formda gizli alan ya da XP değeri yoktur.
 * disabled yalnızca kullanıcı deneyimi içindir; çift puanı veritabanı engeller.
 * "Tamamlandı" yazısı da bu bileşendedir: ayrı olsaydı sayfa yenilenince düğmeyle birlikte "+10 XP" mesajı da kaybolurdu.
 */
export default function TamamlaDugmesi({ gorevId, tamamlandi }: { gorevId: number; tamamlandi: boolean }) {
  const [durum, formAction, bekliyor] = useActionState<TamamlaDurumu, FormData>(tamamla.bind(null, gorevId), {});

  return (
    <form action={formAction} className="flex flex-wrap items-center justify-end gap-2">
      <span aria-live="polite" className="text-sm">
        {durum.mesaj}
      </span>
      {tamamlandi ? (
        <span className="text-sm whitespace-nowrap text-green-700 dark:text-green-400">✓ Tamamlandı</span>
      ) : (
        <button disabled={bekliyor} className="rounded bg-green-700 px-3 py-1 text-sm text-white disabled:opacity-50">
          {bekliyor ? "…" : "Tamamla"}
        </button>
      )}
    </form>
  );
}
