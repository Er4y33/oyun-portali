import { gorevGetir } from "@/lib/gorevler";
import { tamamlamaKaydet } from "@/lib/tamamlamalar";
import { hata, idOku, yetkiKontrol } from "@/lib/api";

/**
 * POST /api/gorevler/[id]/tamamla (11. hafta teslimi, 12. hafta ödeviyle oturuma bağlandı)
 * - Yalnızca giriş yapmış kullanıcıya açık (rol şartı yok): giriş yoksa 401.
 * - Oyuncu artık gövdeden değil oturumdan gelir. 11. haftada gövdedeki { "oyuncu": "ayse" } herkesin başkası adına
 *   görev tamamlamasına izin veriyordu; şimdi kimse başkası adına puan kazanamaz. Gövde gönderilse bile okunmaz.
 * - Görev yoksa 404, pasifse 409, bu kullanıcı zaten tamamladıysa 409. Başka bir kullanıcı aynı görevi tamamlayabilir.
 * - XP miktarını istemci değil görevin kaydı belirler.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const yetki = await yetkiKontrol();
  if ("yanit" in yetki) return yetki.yanit;
  const { kullanici } = yetki;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const gorev = await gorevGetir(id);
  if (!gorev) return hata(404, "Görev bulunamadı");
  if (!gorev.aktif) return hata(409, "Pasif bir görev tamamlanamaz");

  const yeni = await tamamlamaKaydet({ kullaniciId: kullanici.id, gorevId: gorev.id, baslik: gorev.baslik, xp: gorev.xp });
  if (!yeni) return hata(409, "Bu görevi zaten tamamladın");

  return Response.json({ oyuncu: kullanici.ad, kazanilanXp: gorev.xp });
}
