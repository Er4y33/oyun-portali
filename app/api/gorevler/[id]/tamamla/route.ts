import { gorevGetir } from "@/lib/gorevler";
import { TamamlaSemasi } from "@/lib/semalar";
import { dogrulamaHatasi, govdeOku, hata, idOku } from "@/lib/api";

/**
 * Teslim (11. hafta): POST /api/gorevler/[id]/tamamla, gövde { "oyuncu": "ayse" }
 * CRUD'a sığmayan bir eylem olduğu için görevin alt kaynağı olarak modellendi (fiil adreste değil, görevin altında).
 * - Gövde Zod ile doğrulanır: oyuncu adı boş olamaz → 400
 * - Görev yoksa 404, görev pasifse 409 (işlem mevcut durumla çelişiyor)
 * - Başarılıysa 200 { oyuncu, kazanilanXp }. XP'yi istemci değil görevin kaydı belirler: gövdede xp gönderilse bile dikkate alınmaz.
 */
export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  const id = idOku((await params).id);
  if (id === null) return hata(400, "Geçersiz id");

  const govde = await govdeOku(request);
  if (govde === undefined) return hata(400, "İstek gövdesi geçerli JSON olmalı");

  const sonuc = TamamlaSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  const gorev = await gorevGetir(id);
  if (!gorev) return hata(404, "Görev bulunamadı");
  if (!gorev.aktif) return hata(409, "Pasif bir görev tamamlanamaz");

  return Response.json({ oyuncu: sonuc.data.oyuncu, kazanilanXp: gorev.xp });
}
