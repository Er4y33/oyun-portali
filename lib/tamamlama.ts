import "server-only";
import { islem, sorgu } from "./db";

/**
 * Görev tamamlama kayıtları (12. hafta ödevi; 13. haftada PostgreSQL'deki "tamamlamalar" tablosu).
 * Kim olduğu oturumdan, kaç XP kazanacağı veritabanındaki görevden gelir; istekten puan okunmaz.
 */
export const GUNLUK_SINIR = 5;

export type TamamlamaSonucu =
  | { durum: "tamam"; xp: number }
  | { durum: "yok" } // görev yok
  | { durum: "pasif" }
  | { durum: "zaten" }
  | { durum: "sinir" }; // son 24 saatte GUNLUK_SINIR görev tamamlanmış

/**
 * Aynı görevin iki kez yazılmasını birincil anahtar engeller. Günlük sınır ise bir satır SAYISI olduğu için
 * kısıtla korunamaz: aynı anda gelen istekler hepsi "4 görev var" görüp sınırı aşabilir.
 * Bu yüzden önce oyuncunun satırı kilitlenir (FOR UPDATE): aynı oyuncunun istekleri sıraya girer, başka oyuncular
 * beklemez. Kilit ve sayım ayrı sorgulardır; tek sorguda sayım, kilidi beklemeden önceki verileri görürdü.
 */
export async function gorevTamamla(kullaniciId: number, gorevId: number): Promise<TamamlamaSonucu> {
  return islem(async (q): Promise<TamamlamaSonucu> => {
    await q(`SELECT id FROM kullanicilar WHERE id = $1 FOR UPDATE`, [kullaniciId]);

    const [gorev] = await q<{ aktif: boolean; tamamlandi: boolean }>(
      `SELECT g.aktif, EXISTS (
         SELECT 1 FROM tamamlamalar t WHERE t.kullanici_id = $1 AND t.gorev_id = g.id
       ) AS tamamlandi
       FROM gorevler g WHERE g.id = $2`,
      [kullaniciId, gorevId],
    );
    if (!gorev) return { durum: "yok" };
    if (!gorev.aktif) return { durum: "pasif" };
    if (gorev.tamamlandi) return { durum: "zaten" };

    const [{ sayi }] = await q<{ sayi: number }>(
      `SELECT count(*)::int AS sayi FROM tamamlamalar
       WHERE kullanici_id = $1 AND tarih > now() - interval '24 hours'`,
      [kullaniciId],
    );
    if (sayi >= GUNLUK_SINIR) return { durum: "sinir" };

    const [eklenen] = await q<{ xp: number }>(
      `INSERT INTO tamamlamalar (kullanici_id, gorev_id, xp)
       SELECT $1, id, xp FROM gorevler WHERE id = $2 AND aktif
       ON CONFLICT (kullanici_id, gorev_id) DO NOTHING
       RETURNING xp`,
      [kullaniciId, gorevId],
    );
    return eklenen ? { durum: "tamam", xp: eklenen.xp } : { durum: "yok" }; // görev bu arada silinmiş
  });
}

/** Görev listesi için: tek sorguyla bütün id'ler alınır, görev başına ayrı sorgu (N+1) atılmaz. */
export async function tamamlananGorevIdleri(kullaniciId: number) {
  const satirlar = await sorgu<{ gorev_id: number }>(`SELECT gorev_id FROM tamamlamalar WHERE kullanici_id = $1`, [
    kullaniciId,
  ]);
  return new Set(satirlar.map((s) => s.gorev_id));
}

/** Profil sayfası (12. hafta ödevi): tamamlanan görevler ve toplam XP */
export async function kullanicininTamamladiklari(kullaniciId: number) {
  const liste = await sorgu<{ gorevId: number; baslik: string; xp: number }>(
    `SELECT t.gorev_id AS "gorevId", g.baslik, t.xp
     FROM tamamlamalar t JOIN gorevler g ON g.id = t.gorev_id
     WHERE t.kullanici_id = $1 ORDER BY t.tarih`,
    [kullaniciId],
  );
  return { liste, toplamXp: liste.reduce((toplam, t) => toplam + t.xp, 0) };
}

/** Yönetim panelindeki özet sayılar. ::int olmadan pg, count ve SUM sonuçlarını metin olarak getirir. */
export async function istatistikler() {
  const [s] = await sorgu<{ oyuncu: number; gorev: number; tamamlama: number; dagitilanXp: number }>(
    `SELECT (SELECT count(*) FROM kullanicilar)::int AS oyuncu,
            (SELECT count(*) FROM gorevler)::int AS gorev,
            (SELECT count(*) FROM tamamlamalar)::int AS tamamlama,
            (SELECT COALESCE(SUM(xp), 0) FROM tamamlamalar)::int AS "dagitilanXp"`,
  );
  return s;
}

/**
 * Liderlik tablosu (13. hafta ödevi): toplam XP'ye göre ilk 10, tek SELECT. Yalnızca ad seçilir, e-posta seçilmez.
 * Puanlar eşitse o puana önce ulaşan üstte yer alır.
 */
export async function liderlikTablosu() {
  return sorgu<{ id: number; ad: string; toplamXp: number; gorevSayisi: number }>(
    `SELECT k.id, k.ad, SUM(t.xp)::int AS "toplamXp", count(*)::int AS "gorevSayisi"
     FROM kullanicilar k JOIN tamamlamalar t ON t.kullanici_id = k.id
     GROUP BY k.id
     ORDER BY SUM(t.xp) DESC, MAX(t.tarih), k.id
     LIMIT 10`,
  );
}
