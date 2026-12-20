import { rolDegistir } from "@/lib/kullanicilar";
import { RolSemasi } from "@/lib/semalar";
import { dogrulamaHatasi, govdeOku, hata, idOku, yetkiKontrol } from "@/lib/api";

/**
 * Bonus (12. hafta): PATCH /api/kullanicilar/[id] { "rol": "yonetici" | "oyuncu" }. Yalnızca yönetici.
 * Rolü değişen kullanıcının çerezi yenilenmez; yine de bir sonraki isteğinde yeni rolüyle karşılaşır,
 * çünkü DAL (lib/dal.ts → mevcutKullanici) rolü çerezden değil kayıttan okur.
 */
export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const yetki = await yetkiKontrol("yonetici");
  if ("yanit" in yetki) return yetki.yanit;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const govde = await govdeOku(request);
  if (govde === undefined) return hata(400, "İstek gövdesi geçerli JSON olmalı");
  const sonuc = RolSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  // Kendi rolünü düşüren son yönetici uygulamayı yöneticisiz bırakmasın
  if (id === yetki.kullanici.id && sonuc.data.rol !== "yonetici") return hata(409, "Kendi yöneticiliğini kaldıramazsın");

  const kullanici = await rolDegistir(id, sonuc.data.rol);
  if (!kullanici) return hata(404, "Kullanıcı bulunamadı");
  return Response.json({ id: kullanici.id, ad: kullanici.ad, rol: kullanici.rol });
}
