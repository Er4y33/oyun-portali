import { oyunEkleEylemi } from "../actions";

/**
 * Yeni oyun ekleme formu (sunucu bileşeni). useState veya onSubmit yok:
 * form gönderilince Next.js, action'a verilen Server Action'ı sunucuda çalıştırır.
 */
export default function OyunEkleFormu() {
  const girdi =
    "rounded-lg border border-zinc-300 bg-white px-3 py-2 text-sm dark:border-zinc-700 dark:bg-zinc-900";

  return (
    <form
      action={oyunEkleEylemi}
      className="grid max-w-md gap-3 rounded-2xl border border-zinc-200 p-5 dark:border-zinc-800"
    >
      <h2 className="text-lg font-semibold">Yeni oyun ekle</h2>
      <input name="ad" placeholder="Oyun adı" required className={girdi} />
      <input name="tur" placeholder="Tür (örn. Aksiyon)" required className={girdi} />
      <textarea name="aciklama" placeholder="Kısa açıklama" rows={2} className={girdi} />
      <button
        type="submit"
        className="rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
      >
        Ekle
      </button>
    </form>
  );
}
