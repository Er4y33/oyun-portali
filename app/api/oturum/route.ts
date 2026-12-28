import { GirisSemasi } from "@/lib/semalar";
import { kimlikDogrula, mevcutKullanici } from "@/lib/dal";
import { oturumOlustur, oturumSil } from "@/lib/oturum";
import { basarisizDeneme, denemeleriSifirla, engelliMi } from "@/lib/sinir";
import { dogrulamaHatasi, govdeOku, hata } from "@/lib/api";

/**
 * Oturum API'si (12. hafta). Tarayıcıdaki formlar Server Action kullanır; bir Unity oyunu ya da mobil uygulama ise
 * form gönderemez, JSON ile konuşur. Bu uç aynı DAL'ı kullanır ve aynı oturum çerezini verir.
 */

// GET /api/oturum → giriş yapmış kullanıcı (200) ya da 401
export async function GET() {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return hata(401, "Giriş yapılmamış");
  return Response.json(kullanici);
}

// POST /api/oturum { eposta, parola } → giriş yap, oturum çerezini ayarla
export async function POST(request: Request) {
  const govde = await govdeOku(request);
  if (govde === undefined) return hata(400, "İstek gövdesi geçerli JSON olmalı");

  const sonuc = GirisSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  const { eposta, parola } = sonuc.data;
  if (engelliMi(eposta)) return hata(429, "Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.");
  basarisizDeneme(eposta); // parola denetlenmeden önce sayılır: aynı anda gönderilen denemeler sınırı aşamaz

  const kullanici = await kimlikDogrula(eposta, parola);
  // Hangisinin yanlış olduğu söylenmez: "bu e-posta kayıtlı değil" demek kayıtlı e-postaları ele verir
  if (!kullanici) return hata(401, "E-posta veya parola hatalı");

  denemeleriSifirla(eposta);
  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  return Response.json({ id: kullanici.id, ad: kullanici.ad, rol: kullanici.rol });
}

// DELETE /api/oturum → çıkış yap (204)
export async function DELETE() {
  await oturumSil();
  return new Response(null, { status: 204 });
}
