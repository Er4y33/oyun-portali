"use client";

import { useState, useTransition } from "react";
import { gorevKaldir } from "./actions";

/** Silme onayı (13. hafta ödevi): "Sil" önce sorar, görev ancak "Evet, sil" ile silinir. confirm() kullanılmaz. */
export default function SilDugmesi({ gorevId }: { gorevId: number }) {
  const [soruluyor, setSoruluyor] = useState(false);
  const [bekliyor, baslat] = useTransition();

  if (!soruluyor) {
    return (
      <button type="button" onClick={() => setSoruluyor(true)} className="text-red-600 dark:text-red-400">
        Sil
      </button>
    );
  }

  return (
    <div role="alert" className="max-w-56 space-y-1 text-right">
      <p className="font-semibold">Emin misin?</p>
      <p className="text-xs text-zinc-500 dark:text-zinc-400">
        Bu görevden kazanılan XP&apos;ler de silinir. Yalnızca gizlemek için görevi pasif yap.
      </p>
      <div className="flex justify-end gap-3">
        <button
          type="button"
          disabled={bekliyor}
          onClick={() => baslat(() => gorevKaldir(gorevId))}
          className="font-semibold text-red-600 disabled:opacity-50 dark:text-red-400"
        >
          {bekliyor ? "Siliniyor…" : "Evet, sil"}
        </button>
        <button type="button" disabled={bekliyor} onClick={() => setSoruluyor(false)} className="disabled:opacity-50">
          Vazgeç
        </button>
      </div>
    </div>
  );
}
