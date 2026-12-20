import "server-only";
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import type { Rol } from "./kullanicilar";

/**
 * Oturum (12. hafta): imzalı çerez (JWT, HS256). Durumsuz oturum: çerezin içinde kullanıcı kimliği ve rol durur.
 * JWT imzalanır, şifrelenmez: içeriğini herkes okuyabilir ama gizli anahtarı bilmeyen kimse değiştiremez.
 * Bu yüzden çereze yalnızca kimlik ve rol konur; parola ya da e-posta asla.
 * Not: çerezdeki rol, çerezin verildiği andaki roldür. Kesin karar lib/dal.ts'te kayıttaki role göre verilir.
 */
export type OturumVerisi = { kullaniciId: number; rol: Rol };

const YEDI_GUN = 7 * 24 * 60 * 60 * 1000;

/**
 * Ders notundan fark: OTURUM_ANAHTARI tanımlı değilse new TextEncoder().encode(undefined) boş bir anahtar üretir.
 * Boş ya da kısa anahtarla imzalanan çerez tahmin edilebilir; bu yüzden anahtar yoksa ya da 32 karakterden kısaysa
 * uygulama açıkça hata verir (openssl rand -base64 32 en az 44 karakter üretir).
 */
function anahtar() {
  const gizli = process.env.OTURUM_ANAHTARI;
  if (!gizli || gizli.length < 32) {
    throw new Error("OTURUM_ANAHTARI .env.local'da tanımlı değil ya da 32 karakterden kısa (openssl rand -base64 32).");
  }
  return new TextEncoder().encode(gizli);
}

export async function imzala(veri: OturumVerisi) {
  return new SignJWT(veri).setProtectedHeader({ alg: "HS256" }).setIssuedAt().setExpirationTime("7d").sign(anahtar());
}

export async function dogrula(token: string | undefined): Promise<OturumVerisi | null> {
  if (!token) return null;
  try {
    const { payload } = await jwtVerify<OturumVerisi>(token, anahtar(), { algorithms: ["HS256"] });
    return { kullaniciId: payload.kullaniciId, rol: payload.rol };
  } catch {
    return null; // imza bozuk ya da süresi dolmuş
  }
}

export async function oturumOlustur(veri: OturumVerisi) {
  const cerezler = await cookies();
  cerezler.set("oturum", await imzala(veri), {
    httpOnly: true, // sayfadaki JavaScript okuyamaz: bir XSS açığı oturumu çalamaz
    secure: process.env.NODE_ENV === "production", // canlıda yalnızca HTTPS
    sameSite: "lax", // başka siteden gelen form gönderimlerine çerez eklenmez (CSRF)
    path: "/",
    expires: new Date(Date.now() + YEDI_GUN),
  });
}

export async function oturumSil() {
  (await cookies()).delete("oturum");
}

export async function oturumuOku() {
  return dogrula((await cookies()).get("oturum")?.value);
}
