import "server-only";

/**
 * Görev tamamlama kayıtları (12. hafta ödevi). Her kullanıcının tamamladığı görevler ayrı tutulur:
 * aynı kullanıcı aynı görevi ikinci kez tamamlayamaz (409), başka bir kullanıcı tamamlayabilir.
 * Kazanılan XP tamamlama anında kaydedilir: yönetici görevin XP'sini sonradan değiştirse de geçmiş puan değişmez.
 * Bellekte, globalThis üzerinde (veritabanında karşılığı: (kullanici_id, gorev_id) bileşik anahtarlı bir ara tablo).
 */
export interface Tamamlama {
  kullaniciId: number;
  gorevId: number;
  baslik: string;
  xp: number;
  tarih: string;
}

const depo = globalThis as unknown as { tamamlamalar?: Tamamlama[] };
depo.tamamlamalar ??= [];
const tamamlamalar = depo.tamamlamalar;

/** @returns false: bu kullanıcı bu görevi zaten tamamlamış */
export async function tamamlamaKaydet(kayit: Omit<Tamamlama, "tarih">) {
  if (tamamlamalar.some((t) => t.kullaniciId === kayit.kullaniciId && t.gorevId === kayit.gorevId)) return false;
  tamamlamalar.push({ ...kayit, tarih: new Date().toISOString() });
  return true;
}

export async function kullanicininTamamladiklari(kullaniciId: number) {
  const liste = tamamlamalar.filter((t) => t.kullaniciId === kullaniciId);
  return { liste, toplamXp: liste.reduce((toplam, t) => toplam + t.xp, 0) };
}
