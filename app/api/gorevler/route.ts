import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { gorevleriListele, gorevOlustur } from "@/lib/gorevler";
import { GorevOlusturSemasi, ListeSorgusu } from "@/lib/semalar";
import { dogrulamaHatasi, govdeOku, hata, yetkiKontrol } from "@/lib/api";

// GET /api/gorevler?zorluk=zor&aktif=true → 200, geçersiz filtre → 400
export async function GET(request: NextRequest) {
  const sorgu = ListeSorgusu.safeParse(Object.fromEntries(request.nextUrl.searchParams));
  if (!sorgu.success) return dogrulamaHatasi(sorgu.error);

  return Response.json(await gorevleriListele(sorgu.data));
}

// POST /api/gorevler → 201 + Location başlığı; bozuk JSON veya geçersiz girdi → 400
// 12. hafta: yalnızca yönetici (giriş yok → 401, oyuncu → 403). 11. haftadaki API anahtarının yerini oturum ve rol aldı.
export async function POST(request: Request) {
  const yetki = await yetkiKontrol("yonetici");
  if ("yanit" in yetki) return yetki.yanit;

  const govde = await govdeOku(request);
  if (govde === undefined) return hata(400, "İstek gövdesi geçerli JSON olmalı");

  const sonuc = GorevOlusturSemasi.safeParse(govde);
  if (!sonuc.success) return dogrulamaHatasi(sonuc.error);

  const yeni = await gorevOlustur(sonuc.data);
  revalidatePath("/gorevler"); // liste sayfası yeni görevi göstersin
  return Response.json(yeni, {
    status: 201,
    headers: { Location: `/api/gorevler/${yeni.id}` },
  });
}
