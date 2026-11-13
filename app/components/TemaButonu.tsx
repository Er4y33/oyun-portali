"use client";

import { useTema } from "./TemaSaglayici";

/**
 * Menüdeki tema düğmesi: tıklanınca context'teki degistir() çağrılır.
 * Düğmenin yazısını da Tailwind seçer: dark:hidden koyu temada gizler, hidden dark:inline yalnızca koyu temada gösterir.
 * Böylece sayfa yenilendiğinde yazı, sunucunun bilemediği kayıtlı temayla her zaman uyumlu olur.
 */
export default function TemaButonu() {
  const { degistir } = useTema();

  return (
    <button
      type="button"
      onClick={degistir}
      aria-label="Temayı değiştir"
      className="rounded-full border border-zinc-300 px-3 py-1 text-sm font-medium transition hover:bg-zinc-100 dark:border-zinc-700 dark:hover:bg-zinc-800"
    >
      <span className="dark:hidden">🌙 Koyu</span>
      <span className="hidden dark:inline">☀️ Açık</span>
    </button>
  );
}
