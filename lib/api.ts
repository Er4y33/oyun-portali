import * as z from "zod";
import { mevcutKullanici } from "./dal";
import type { Rol } from "./kullanicilar";

/**
 * API yardımcıları (11. hafta). Tüm hata yanıtları aynı biçimde döner: { hata: { mesaj, ayrinti? } }
 * Böylece API'yi kullanan istemci hataları tek bir yerde ele alabilir.
 */
export function hata(status: number, mesaj: string, ayrinti?: unknown) {
  return Response.json({ hata: { mesaj, ayrinti } }, { status });
}

export function dogrulamaHatasi(err: z.ZodError) {
  return hata(400, "Geçersiz girdi", z.flattenError(err).fieldErrors);
}

// Bozuk JSON gelirse hata fırlatmak yerine undefined döner
export async function govdeOku(request: Request): Promise<unknown> {
  try {
    return await request.json();
  } catch {
    return undefined;
  }
}

const EN_BUYUK_ID = 2_147_483_647; // PostgreSQL INTEGER sınırı: daha büyüğü sorguda hata (500) olurdu

// "2" → 2; "abc", "0", "-1", "1.5", "99999999999" → null
export function idOku(deger: string) {
  const id = Number(deger);
  return Number.isInteger(id) && id > 0 && id <= EN_BUYUK_ID ? id : null;
}

// Route Handler'lar için yetki kontrolü (12. hafta): 401 (giriş yok) ya da 403 (yetki yok) yanıtı, ya da kullanıcı.
// Rol kayıttan okunur (lib/dal.ts); çerezdeki eski role güvenilmez.
export async function yetkiKontrol(gerekenRol?: Rol) {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { yanit: hata(401, "Giriş yapmanız gerekiyor") } as const;
  if (gerekenRol && kullanici.rol !== gerekenRol) {
    return { yanit: hata(403, "Bu işlem için yetkiniz yok") } as const;
  }
  return { kullanici } as const;
}
