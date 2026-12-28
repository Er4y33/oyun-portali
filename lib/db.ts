import "server-only";
import { Pool, type QueryResultRow } from "pg";
import { env } from "./env";

/**
 * Veritabanı bağlantısı (13. hafta). Tek bir bağlantı havuzu vardır.
 * Geliştirmede dosyalar her kaydedildiğinde yeniden yüklendiği için havuz globalThis üzerinde tutulur;
 * yoksa her kayıtta yeni bir havuz açılır.
 */
const depo = globalThis as unknown as { havuz?: Pool };

function havuzAc() {
  const yeni = new Pool({ connectionString: env.DATABASE_URL, max: 10 });
  // Veritabanı durursa boştaki bağlantılar "error" olayı verir; dinleyen olmazsa Node.js süreci kapanır
  yeni.on("error", (e) => console.error("Veritabanı bağlantısı koptu:", e.message));
  return yeni;
}

const havuz = (depo.havuz ??= havuzAc());

export type Sorgu = <T extends QueryResultRow>(metin: string, degerler?: unknown[]) => Promise<T[]>;

// Tüm sorgular buradan geçer. Değerler HER ZAMAN ayrı dizide gönderilir ($1, $2, ...)
export const sorgu: Sorgu = async <T extends QueryResultRow>(metin: string, degerler: unknown[] = []) => {
  const sonuc = await havuz.query<T>(metin, degerler);
  return sonuc.rows;
};

/**
 * Birden çok sorguyu tek bir transaction içinde çalıştırır: hepsi yazılır ya da hiçbiri yazılmaz.
 * İçerideki sorgular parametre olarak gelen q ile çalıştırılır; hepsi aynı bağlantıyı kullanmalıdır.
 */
export async function islem<S>(is: (q: Sorgu) => Promise<S>): Promise<S> {
  const baglanti = await havuz.connect();
  let bozuk = false;
  try {
    await baglanti.query("BEGIN");
    const sonuc = await is(async <T extends QueryResultRow>(metin: string, degerler: unknown[] = []) => {
      return (await baglanti.query<T>(metin, degerler)).rows;
    });
    await baglanti.query("COMMIT");
    return sonuc;
  } catch (e) {
    await baglanti.query("ROLLBACK").catch(() => (bozuk = true));
    throw e;
  } finally {
    baglanti.release(bozuk); // geri alınamayan bağlantı havuza dönmez, kapatılır
  }
}
