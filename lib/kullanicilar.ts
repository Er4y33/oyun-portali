import "server-only";

/**
 * Kullanıcı deposu (12. hafta). Görevler gibi bellekte, globalThis üzerinde: sunucu yeniden başlayınca kayıtlar silinir.
 * Gerçek projede (Qadro) bu dosyanın yerini veritabanı sorguları alır.
 */
export type Rol = "oyuncu" | "yonetici";

export interface Kullanici {
  id: number;
  ad: string;
  eposta: string;
  parolaHash: string;
  rol: Rol;
}

const depo = globalThis as unknown as { kullanicilar?: Kullanici[]; sonKullaniciId?: number };
depo.kullanicilar ??= [];
const kullanicilar = depo.kullanicilar;

export async function kullaniciBulEposta(eposta: string) {
  return kullanicilar.find((k) => k.eposta === eposta);
}

export async function kullaniciGetir(id: number) {
  return kullanicilar.find((k) => k.id === id);
}

export async function kullaniciOlustur(veri: { ad: string; eposta: string; parolaHash: string }) {
  depo.sonKullaniciId = (depo.sonKullaniciId ?? 0) + 1;
  // .env.local'daki YONETICI_EPOSTA ile kayıt olan kişi yönetici olur (veritabanı olmadan ilk yöneticiyi belirlemenin basit yolu).
  // Ders notundan fark: e-posta kayıtta küçük harfe çevrildiği için ortam değişkeni de küçük harfle karşılaştırılır.
  const yonetici = process.env.YONETICI_EPOSTA?.trim().toLowerCase();
  const rol: Rol = yonetici && veri.eposta === yonetici ? "yonetici" : "oyuncu";
  const yeni: Kullanici = { id: depo.sonKullaniciId, ...veri, rol };
  kullanicilar.push(yeni);
  return yeni;
}

/** Bonus: yönetici bir kullanıcının rolünü değiştirir (PATCH /api/kullanicilar/[id]) */
export async function rolDegistir(id: number, rol: Rol) {
  const kullanici = kullanicilar.find((k) => k.id === id);
  if (!kullanici) return undefined;
  kullanici.rol = rol;
  return kullanici;
}
