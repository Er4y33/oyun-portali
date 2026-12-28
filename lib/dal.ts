import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { oturumuOku } from "./oturum";
import { kullaniciBulEposta, kullaniciGetir } from "./kullanicilar";
import { parolaDogrula } from "./parola";

/**
 * Veri erişim katmanı (DAL, 12. hafta): "şu an kim giriş yapmış?" sorusunun tek cevap yeri.
 * Sayfalar, Server Action'lar ve Route Handler'lar kullanıcıyı yalnızca buradan alır; böylece kontrol unutulmaz.
 */

// Oturumdaki kullanıcıyı kayıttan okur ve yalnızca gereken alanları döndürür (DTO: parola hash'i bu katmanı terk etmez).
// Rolü çerezden değil kayıttan alır: rolü değişen kullanıcının eski çerezi işe yaramaz.
// cache: aynı sayfa çiziminde beş bileşen çağırsa da iş bir kez yapılır (Server Action ve Route Handler'da etkisizdir).
export const mevcutKullanici = cache(async () => {
  const oturum = await oturumuOku();
  if (!oturum) return null;
  const kullanici = await kullaniciGetir(oturum.kullaniciId);
  if (!kullanici) return null;
  return { id: kullanici.id, ad: kullanici.ad, rol: kullanici.rol };
});

// Sayfalar için: giriş yoksa giriş sayfasına gönderir
export async function girisGerekli() {
  const kullanici = await mevcutKullanici();
  if (!kullanici) redirect("/giris");
  return kullanici;
}

// Yönetim sayfaları ve eylemleri için (13. hafta): yönetici değilse görev listesine gönderir
export async function yoneticiGerekli() {
  const kullanici = await girisGerekli();
  if (kullanici.rol !== "yonetici") redirect("/gorevler");
  return kullanici;
}

// E-posta ve parolayı denetler; Server Action ve Route Handler ortak kullanır
export async function kimlikDogrula(eposta: string, parola: string) {
  const kullanici = await kullaniciBulEposta(eposta);
  if (!kullanici) return null;
  if (!(await parolaDogrula(parola, kullanici.parolaHash))) return null;
  return kullanici;
}
