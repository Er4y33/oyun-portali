"use client"; // hata sınırları istemci bileşenidir

/**
 * Kök hata ekranı (13. hafta): alt klasörde yakalanmayan hatalar ve alt düzenlerin hataları buraya gelir.
 * Ayrıntı kullanıcıya gösterilmez; digest kodu sunucu günlüğündeki kaydı bulmaya yarar.
 * retry: Next.js 16'nın verdiği işlev; veriyi yeniden isteyip bölümü yeniden çizer.
 */
export default function UygulamaHatasi({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="space-y-3 p-6" role="alert">
      <h2 className="text-lg font-bold">Bir şeyler ters gitti</h2>
      <p className="text-sm text-zinc-500 dark:text-zinc-400">Hata kodu: {error.digest ?? "bilinmiyor"}</p>
      <button onClick={() => retry()} className="rounded border border-zinc-300 px-3 py-1 dark:border-zinc-700">
        Tekrar dene
      </button>
    </div>
  );
}
