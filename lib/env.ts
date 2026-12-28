import "server-only";
import * as z from "zod";

/**
 * Ortam değişkenleri (13. hafta) uygulama açılırken bir kez doğrulanır: eksik ya da hatalı bir değer
 * ilk giriş denemesinde değil hemen ve adıyla bildirilir. Kodun geri kalanı process.env yerine env kullanır.
 */
const EnvSemasi = z.object({
  DATABASE_URL: z
    .string("DATABASE_URL .env.local'da tanımlı değil")
    .startsWith("postgres", "DATABASE_URL bir PostgreSQL adresi olmalı"),
  OTURUM_ANAHTARI: z
    .string("OTURUM_ANAHTARI .env.local'da tanımlı değil")
    .min(32, "OTURUM_ANAHTARI en az 32 karakter olmalı (openssl rand -base64 32)"),
  // Kayıtta e-posta küçük harfe çevrildiği için burada da çevrilir (12. hafta). Boş bırakılırsa tanımsız sayılır.
  YONETICI_EPOSTA: z.preprocess(
    (deger) => deger || undefined,
    z.string().trim().toLowerCase().pipe(z.email("YONETICI_EPOSTA geçerli bir e-posta olmalı")).optional(),
  ),
});

export const env = EnvSemasi.parse(process.env);
