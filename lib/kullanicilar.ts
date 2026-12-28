import "server-only";
import { sorgu } from "./db";
import { env } from "./env";

/** Kullanıcı deposu (12. hafta; 13. haftada içi PostgreSQL oldu). */
export type Rol = "oyuncu" | "yonetici";

export interface Kullanici {
  id: number;
  ad: string;
  eposta: string;
  parolaHash: string;
  rol: Rol;
}

// Sütun adları snake_case, TypeScript alanları camelCase: AS ile eşliyoruz
const ALANLAR = `id, ad, eposta, parola_hash AS "parolaHash", rol`;

export async function kullaniciBulEposta(eposta: string): Promise<Kullanici | undefined> {
  const [k] = await sorgu<Kullanici>(`SELECT ${ALANLAR} FROM kullanicilar WHERE eposta = $1`, [eposta]);
  return k;
}

export async function kullaniciGetir(id: number): Promise<Kullanici | undefined> {
  const [k] = await sorgu<Kullanici>(`SELECT ${ALANLAR} FROM kullanicilar WHERE id = $1`, [id]);
  return k;
}

/** E-posta zaten kayıtlıysa veritabanı 23505 (UNIQUE ihlali) hatası fırlatır; çağıran taraf mesaja çevirir. */
export async function kullaniciOlustur(veri: { ad: string; eposta: string; parolaHash: string }) {
  // YONETICI_EPOSTA ile kayıt olan kişi yönetici olur (ilk yöneticiyi belirlemenin basit yolu)
  const rol: Rol = veri.eposta === env.YONETICI_EPOSTA ? "yonetici" : "oyuncu";
  const [yeni] = await sorgu<Kullanici>(
    `INSERT INTO kullanicilar (ad, eposta, parola_hash, rol) VALUES ($1, $2, $3, $4) RETURNING ${ALANLAR}`,
    [veri.ad, veri.eposta, veri.parolaHash, rol],
  );
  return yeni;
}

/** Rol değiştirir (12. haftanın PATCH ucu ve yönetim paneli). Kullanıcı yoksa undefined. */
export async function rolDegistir(id: number, rol: Rol) {
  const [k] = await sorgu<{ id: number; ad: string; rol: Rol }>(
    `UPDATE kullanicilar SET rol = $2 WHERE id = $1 RETURNING id, ad, rol`,
    [id, rol],
  );
  return k as { id: number; ad: string; rol: Rol } | undefined;
}

// Yönetim paneli için: parola hash'i SEÇİLMEZ
export async function kullanicilariListele() {
  return sorgu<{ id: number; ad: string; eposta: string; rol: Rol; toplamXp: number }>(
    `SELECT k.id, k.ad, k.eposta, k.rol, COALESCE(SUM(t.xp), 0)::int AS "toplamXp"
     FROM kullanicilar k LEFT JOIN tamamlamalar t ON t.kullanici_id = k.id
     GROUP BY k.id ORDER BY k.id`,
  );
}
