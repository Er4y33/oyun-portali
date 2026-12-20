import { NextResponse, type NextRequest } from "next/server";
import { dogrula } from "@/lib/oturum";

/**
 * Proxy (12. hafta): iyimser ön kontrol. Yalnızca çerezin imzasına ve içindeki role bakar, veritabanına gitmez.
 * Asıl kontrol sayfada (girisGerekli), Server Action'da ve Route Handler'da (yetkiKontrol) tekrar yapılır:
 * proxy kullanıcıyı nazikçe yönlendirir, DAL kapıyı kilitler. Proxy silinse bile uygulama güvenli kalır.
 *
 * 11. haftadaki "/api altında yazma isteğine API anahtarı" kontrolü kaldırıldı; yerini oturum ve rol aldı
 * (POST/PATCH/DELETE /api/gorevler ve POST /api/oyunlar artık yetkiKontrol("yonetici") ile korunuyor).
 */
export async function proxy(request: NextRequest) {
  const oturum = await dogrula(request.cookies.get("oturum")?.value);

  if (!oturum) {
    return NextResponse.redirect(new URL("/giris", request.nextUrl));
  }
  if (request.nextUrl.pathname.startsWith("/gorevler/yeni") && oturum.rol !== "yonetici") {
    return NextResponse.redirect(new URL("/gorevler", request.nextUrl));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/profil", "/gorevler/yeni"],
};
