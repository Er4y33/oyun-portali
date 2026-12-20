import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

/**
 * Parola hash'i (12. hafta). Parola veritabanına asla olduğu gibi yazılmaz.
 * - scrypt: bilerek yavaş tasarlanmış bir algoritma; saldırgan saniyede milyarlarca deneme yapamaz (SHA-256 gibi hızlı değil).
 * - Tuz: her kullanıcıya rastgele 16 bayt; aynı parolayı kullanan iki kişinin hash'i farklı olur.
 * - timingSafeEqual: karşılaştırma, ilk fark nerede olursa olsun hep aynı sürede biter (zamanlama saldırısına karşı).
 * Node.js'in kendi crypto modülünde hazır geldiği için ek paket gerekmez.
 */
const scryptAsync = promisify(scrypt) as (parola: string, tuz: Buffer, uzunluk: number) => Promise<Buffer>;

// Kayıt biçimi: "tuz:hash" (ikisi de hex)
export async function parolaHashle(parola: string) {
  const tuz = randomBytes(16);
  const hash = await scryptAsync(parola, tuz, 64);
  return `${tuz.toString("hex")}:${hash.toString("hex")}`;
}

export async function parolaDogrula(parola: string, kayitli: string) {
  const [tuzHex, hashHex] = kayitli.split(":");
  if (!tuzHex || !hashHex) return false;
  const beklenen = Buffer.from(hashHex, "hex");
  const hesaplanan = await scryptAsync(parola, Buffer.from(tuzHex, "hex"), beklenen.length);
  return timingSafeEqual(hesaplanan, beklenen);
}
