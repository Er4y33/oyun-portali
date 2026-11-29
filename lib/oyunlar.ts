/**
 * Veri katmanı (tek kaynak): sayfalar, Route Handler'lar ve Server Action'lar oyunlara yalnızca bu dosya üzerinden erişir.
 * Veri şimdilik bellekte bir dizi; sunucu yeniden başlayınca sonradan eklenen oyunlar sıfırlanır.
 * Fonksiyonlar bilinçli olarak async: 9. haftada içleri PostgreSQL ile dolduğunda onları çağıran kod değişmeyecek.
 */
export interface Oyun {
  id: number;
  ad: string;
  emoji: string;
  tur: string;
  aciklama: string;
  durum: "hazir" | "yakinda";
}

const ilkOyunlar: Oyun[] = [
  { id: 1, ad: "XOX", emoji: "❌", tur: "Strateji", aciklama: "İki kişilik klasik üçte üç.", durum: "yakinda" },
  { id: 2, ad: "Yılan", emoji: "🐍", tur: "Arcade", aciklama: "Yemleri topla, kuyruğuna çarpma.", durum: "yakinda" },
  { id: 3, ad: "Hafıza Kartları", emoji: "🃏", tur: "Bulmaca", aciklama: "Eşleri bul, en az hamlede bitir.", durum: "yakinda" },
  { id: 4, ad: "Tetris", emoji: "🧱", tur: "Bulmaca", aciklama: "Blokları diz, satırları temizle.", durum: "yakinda" },
];

/**
 * Next.js sayfaları ve API uçlarını ayrı paketler hâlinde derler; her paket bu dosyanın kendi kopyasını yükler.
 * Dizi globalThis üzerinde tutulmazsa API'den eklenen oyun sayfalarda görünmez. (Veritabanına geçince bu gerek kalkacak.)
 */
const depo = globalThis as typeof globalThis & { __oyunlar?: Oyun[] };
const oyunlar: Oyun[] = (depo.__oyunlar ??= [...ilkOyunlar]);

/** Tüm oyunlar; tur verilirse yalnızca o türdekiler (büyük/küçük harf duyarsız). */
export async function oyunlariGetir(tur?: string): Promise<Oyun[]> {
  if (!tur) return [...oyunlar];
  return oyunlar.filter((o) => o.tur.toLocaleLowerCase("tr") === tur.toLocaleLowerCase("tr"));
}

/** Tek oyun; bulunamazsa undefined (çağıran taraf 404 döndürür). */
export async function oyunGetir(id: number): Promise<Oyun | undefined> {
  return oyunlar.find((o) => o.id === id);
}

/** Yeni oyun ekler. id otomatik verilir; yeni oyunlar "Yakında" durumunda ve 🎮 simgesiyle başlar. */
export async function oyunEkle(veri: Pick<Oyun, "ad" | "tur" | "aciklama">): Promise<Oyun> {
  const yeni: Oyun = {
    id: Math.max(0, ...oyunlar.map((o) => o.id)) + 1,
    emoji: "🎮",
    durum: "yakinda",
    ...veri,
  };
  oyunlar.push(yeni);
  return yeni;
}
