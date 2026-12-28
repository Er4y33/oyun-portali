import { yoneticiGerekli } from "@/lib/dal";
import { kullanicilariListele } from "@/lib/kullanicilar";
import { rolGuncelle } from "../actions";

/** Kullanıcılar (13. hafta): toplam XP ve rol değiştirme. Yönetici kendi rolünü değiştiremez. */
export default async function KullanicilarSayfasi() {
  const ben = await yoneticiGerekli();
  const kullanicilar = await kullanicilariListele();

  return (
    <main className="space-y-4">
      <h1 className="text-xl font-bold">Kullanıcılar</h1>
      <div className="overflow-x-auto">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-zinc-200 dark:border-zinc-800">
            <tr>
              <th className="py-2 pr-3">Ad</th>
              <th className="pr-3">E-posta</th>
              <th className="pr-3">XP</th>
              <th>Rol</th>
            </tr>
          </thead>
          <tbody>
            {kullanicilar.map((k) => (
              <tr key={k.id} className="border-b border-zinc-200 dark:border-zinc-800">
                <td className="py-2 pr-3">{k.ad}</td>
                <td className="pr-3">{k.eposta}</td>
                <td className="pr-3">{k.toplamXp}</td>
                <td>
                  {k.id === ben.id ? (
                    <span>Yönetici (sen)</span>
                  ) : (
                    // key: rol değişince seçim kutusu yeni değerle baştan çizilir
                    <form key={k.rol} action={rolGuncelle.bind(null, k.id)} className="flex gap-2">
                      <select
                        name="rol"
                        aria-label={`${k.ad} rolü`}
                        defaultValue={k.rol}
                        className="rounded border border-zinc-300 p-1 dark:border-zinc-700 dark:bg-zinc-900"
                      >
                        <option value="oyuncu">Oyuncu</option>
                        <option value="yonetici">Yönetici</option>
                      </select>
                      <button className="text-blue-600 dark:text-blue-400">Kaydet</button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </main>
  );
}
