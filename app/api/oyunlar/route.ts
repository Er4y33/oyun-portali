import type { NextRequest } from "next/server";
import { revalidatePath } from "next/cache";
import { oyunEkle, oyunlariGetir } from "@/lib/oyunlar";
import { yetkiKontrol } from "@/lib/api";

/**
 * Route Handler: /api/oyunlar
 * Dışarıya açık API ucu. Bir Unity/Godot oyunu ya da başka bir site bu adrese düz HTTP isteğiyle ulaşabilir.
 * Fonksiyon adı = HTTP metodu (GET, POST).
 */

// GET /api/oyunlar  veya  GET /api/oyunlar?tur=Bulmaca
export async function GET(request: NextRequest) {
  const tur = request.nextUrl.searchParams.get("tur") ?? undefined;
  const liste = await oyunlariGetir(tur);
  return Response.json(liste);
}

// POST /api/oyunlar  gövde: { "ad": "...", "tur": "...", "aciklama": "..." }
// 12. hafta: 11. haftadaki API anahtarı kaldırıldı; oyun eklemek artık yöneticiye açık (giriş yok → 401, oyuncu → 403)
export async function POST(request: Request) {
  const yetki = await yetkiKontrol("yonetici");
  if ("yanit" in yetki) return yetki.yanit;

  let govde: Record<string, unknown>;
  try {
    govde = await request.json();
  } catch {
    return Response.json({ hata: "Gövde geçerli bir JSON olmalı" }, { status: 400 });
  }

  const ad = String(govde.ad ?? "").trim();
  const tur = String(govde.tur ?? "").trim();
  if (!ad || !tur) {
    return Response.json({ hata: "ad ve tur zorunludur" }, { status: 400 }); // eksik veri → 400
  }

  const yeni = await oyunEkle({ ad, tur, aciklama: String(govde.aciklama ?? "").trim() });
  revalidatePath("/oyunlar"); // liste sayfası bir sonraki ziyarette yeni oyunla üretilsin
  revalidatePath("/");
  return Response.json(yeni, { status: 201 }); // başarıyla oluşturuldu → 201
}
