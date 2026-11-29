import { oyunGetir } from "@/lib/oyunlar";

/**
 * Route Handler: /api/oyunlar/[id]
 * Next.js 15'ten beri params bir Promise; kullanmadan önce await edilir.
 */
export async function GET(_request: Request, { params }: RouteContext<"/api/oyunlar/[id]">) {
  const { id } = await params;
  const oyun = await oyunGetir(Number(id));

  if (!oyun) {
    return Response.json({ hata: "Oyun bulunamadı" }, { status: 404 }); // bulunamadı → 404
  }
  return Response.json(oyun);
}
