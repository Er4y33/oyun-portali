"use client";

import { useActionState } from "react";
import type { HesapDurumu } from "./actions";

type Props = {
  eylem: (onceki: HesapDurumu, formData: FormData) => Promise<HesapDurumu>;
  kayit?: boolean; // true: kayıt formu (ad alanı da var)
};

/** Kayıt ve giriş aynı formu kullanır; yalnızca bağlı oldukları Server Action farklıdır (12. hafta). */
export default function HesapFormu({ eylem, kayit = false }: Props) {
  const [durum, formAction, bekliyor] = useActionState(eylem, {});
  const h = durum.hatalar;
  const alan = "rounded-lg border border-zinc-300 bg-white px-3 py-2 dark:border-zinc-700 dark:bg-zinc-900";
  const hataYazisi = "text-sm text-red-600 dark:text-red-400";

  return (
    <form action={formAction} className="grid max-w-sm gap-3">
      {kayit && (
        <label className="grid gap-1">
          Ad
          <input name="ad" defaultValue={durum.degerler?.ad} className={alan} />
          {h?.ad && <span className={hataYazisi}>{h.ad[0]}</span>}
        </label>
      )}
      <label className="grid gap-1">
        E-posta
        <input name="eposta" type="email" defaultValue={durum.degerler?.eposta} className={alan} />
        {h?.eposta && <span className={hataYazisi}>{h.eposta[0]}</span>}
      </label>
      <label className="grid gap-1">
        Parola
        <input name="parola" type="password" className={alan} />
        {h?.parola && <span className={hataYazisi}>{h.parola[0]}</span>}
      </label>
      {durum.mesaj && (
        <p aria-live="polite" className={hataYazisi}>
          {durum.mesaj}
        </p>
      )}
      <button
        disabled={bekliyor}
        className="rounded-full bg-indigo-600 px-5 py-2 font-semibold text-white transition hover:bg-indigo-500 disabled:opacity-50"
      >
        {bekliyor ? "Bekleyin…" : kayit ? "Kayıt ol" : "Giriş yap"}
      </button>
    </form>
  );
}
