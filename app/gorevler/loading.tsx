/** Görev listesinin verisi gelene kadar gösterilen iskelet (13. hafta) */
export default function Yukleniyor() {
  return (
    <main className="max-w-xl animate-pulse space-y-2 p-6" role="status" aria-label="Yükleniyor">
      <div className="h-8 w-40 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-16 rounded bg-zinc-200 dark:bg-zinc-800" />
      <div className="h-16 rounded bg-zinc-200 dark:bg-zinc-800" />
    </main>
  );
}
