import { GUNLUK_SINIR, gorevTamamla } from "@/lib/tamamlama";
import { hata, idOku, yetkiKontrol } from "@/lib/api";

/**
 * POST /api/gorevler/[id]/tamamla (11. hafta teslimi, 12. hafta ödeviyle oturuma bağlandı)
 * - Yalnızca giriş yapmış kullanıcıya açık (rol şartı yok): giriş yoksa 401.
 * - Oyuncu artık gövdeden değil oturumdan gelir. 11. haftada gövdedeki { "oyuncu": "ayse" } herkesin başkası adına
 *   görev tamamlamasına izin veriyordu; şimdi kimse başkası adına puan kazanamaz. Gövde gönderilse bile okunmaz.
 * - Görev yoksa 404, pasifse 409, bu kullanıcı zaten tamamladıysa 409. Başka bir kullanıcı aynı görevi tamamlayabilir.
 * - Son 24 saatte 5 görev tamamlandıysa 429 (13. hafta). Bütün kurallar lib/tamamlama.ts içindeki gorevTamamla'da.
 * - XP miktarını istemci değil görevin kaydı belirler.
 */
export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const yetki = await yetkiKontrol();
  if ("yanit" in yetki) return yetki.yanit;
  const { kullanici } = yetki;

  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const sonuc = await gorevTamamla(kullanici.id, id);
  switch (sonuc.durum) {
    case "yok":
      return hata(404, "Görev bulunamadı");
    case "pasif":
      return hata(409, "Pasif bir görev tamamlanamaz");
    case "zaten":
      return hata(409, "Bu görevi zaten tamamladın");
    case "sinir":
      return hata(429, `Son 24 saatte en fazla ${GUNLUK_SINIR} görev tamamlayabilirsin`);
    case "tamam":
      return Response.json({ oyuncu: kullanici.ad, kazanilanXp: sonuc.xp });
  }
}
