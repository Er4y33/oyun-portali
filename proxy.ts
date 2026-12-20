import { NextResponse, type NextRequest } from "next/server";

/**
 * Proxy (11. hafta; Next.js 16'da middleware'in yeni adı). İstek sayfaya veya Route Handler'a ulaşmadan önce çalışır.
 * /api altındaki yazma isteklerinde (POST, PATCH, DELETE) API anahtarı ister; okuma (GET) herkese açık kalır.
 * Anahtar koda yazılmaz, .env.local'daki API_ANAHTARI'ndan okunur. Server Action'lar /api altında olmadığı için etkilenmez.
 * Proxy yalnızca hızlı ön kontrol içindir; "bu oyuncu bu görevi silebilir mi?" gibi kararlar 12. haftada uçların içinde verilecek.
 */
export function proxy(request: NextRequest) {
  const yazmaIstegi = request.method !== "GET";
  const anahtar = request.headers.get("x-api-anahtari");
  const beklenen = process.env.API_ANAHTARI;

  // Ders notundan fark: .env.local'da API_ANAHTARI tanımlı değilse undefined !== undefined yanlış olur ve
  // anahtarsız istek geçerdi. Bu yüzden anahtar tanımlı değilse yazma istekleri de reddedilir.
  if (yazmaIstegi && (!beklenen || anahtar !== beklenen)) {
    return NextResponse.json({ hata: { mesaj: "Geçerli bir API anahtarı gerekli" } }, { status: 401 });
  }
  return NextResponse.next();
}

export const config = {
  matcher: "/api/:path*",
};
