import "server-only";
import { sorgu } from "./db";

/**
 * Görev (quest) veri katmanı (11. hafta; 13. haftada içi PostgreSQL oldu).
 * Route Handler'lar, Server Action'lar ve sayfalar görevlere yalnızca bu dosyadan erişir. Fonksiyonların adları ve
 * imzaları değişmediği için onları çağıran kod bu geçişte değişmedi.
 */
export interface Gorev {
  id: number;
  baslik: string;
  aciklama: string;
  xp: number;
  zorluk: "kolay" | "orta" | "zor";
  aktif: boolean;
}

// Bizim yazdığımız sabit metin olduğu için SQL'e şablon dizesiyle girebilir; kullanıcıdan gelen değer asla giremez
const ALANLAR = "id, baslik, aciklama, xp, zorluk, aktif";

export async function gorevleriListele(filtre: { zorluk?: Gorev["zorluk"]; aktif?: boolean } = {}) {
  // NULL gelen filtre o koşulu devre dışı bırakır
  return sorgu<Gorev>(
    `SELECT ${ALANLAR} FROM gorevler
     WHERE ($1::text IS NULL OR zorluk = $1)
       AND ($2::boolean IS NULL OR aktif = $2)
     ORDER BY id`,
    [filtre.zorluk ?? null, filtre.aktif ?? null],
  );
}

export async function gorevGetir(id: number): Promise<Gorev | undefined> {
  const [gorev] = await sorgu<Gorev>(`SELECT ${ALANLAR} FROM gorevler WHERE id = $1`, [id]);
  return gorev;
}

export async function gorevOlustur(veri: Omit<Gorev, "id">) {
  const [yeni] = await sorgu<Gorev>(
    `INSERT INTO gorevler (baslik, aciklama, xp, zorluk, aktif)
     VALUES ($1, $2, $3, $4, $5) RETURNING ${ALANLAR}`,
    [veri.baslik, veri.aciklama, veri.xp, veri.zorluk, veri.aktif],
  );
  return yeni;
}

export async function gorevGuncelle(id: number, d: Partial<Omit<Gorev, "id">>): Promise<Gorev | undefined> {
  // Gönderilmeyen alan NULL olur, COALESCE eski değeri korur
  const [gorev] = await sorgu<Gorev>(
    `UPDATE gorevler SET
       baslik   = COALESCE($2, baslik),
       aciklama = COALESCE($3, aciklama),
       xp       = COALESCE($4, xp),
       zorluk   = COALESCE($5, zorluk),
       aktif    = COALESCE($6, aktif)
     WHERE id = $1 RETURNING ${ALANLAR}`,
    [id, d.baslik ?? null, d.aciklama ?? null, d.xp ?? null, d.zorluk ?? null, d.aktif ?? null],
  );
  return gorev; // satır yoksa undefined
}

export async function gorevSil(id: number) {
  const silinen = await sorgu(`DELETE FROM gorevler WHERE id = $1 RETURNING id`, [id]);
  return silinen.length > 0;
}
