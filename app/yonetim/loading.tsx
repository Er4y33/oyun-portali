/** Yönetim sayfalarının verisi gelene kadar gösterilen iskelet (13. hafta) */
export default function Yukleniyor() {
  return (
    <main className="animate-pulse space-y-6" role="status" aria-label="Yükleniyor">
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {[1, 2, 3, 4].map((n) => (
          <div key={n} className="h-20 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
        ))}
      </div>
      <div className="h-48 rounded bg-zinc-200 dark:bg-zinc-800" />
    </main>
  );
}
