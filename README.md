# Oyun Portalı

Web Programlama dersi haftalık uygulamaları.

## Haftalar

- **1. Hafta:** İlk Git deposu
- **2. Hafta:** Next.js kurulumu ve ilk değişiklikler
  - Varsayılan sayfa yerine oyun listesi (`app/page.tsx`, veriler `lib/oyunlar.ts`)
  - Yeni sayfa: `/hakkinda` (`app/hakkinda/page.tsx`)
  - İstemci bileşeni örneği: beğeni düğmesi (`app/components/BegeniButonu.tsx`)
  - Sayfa dili ve başlığı Türkçe

- **3. Hafta:** Blog ve iç içe layout
  - `app/blog/layout.tsx`: /blog altındaki tüm sayfalara ortak menü ve alt bilgi
  - `app/blog/page.tsx`: tanıtım bölümü ve yazı listesi (`/blog`)
  - `app/blog/[slug]/page.tsx`: dinamik yazı sayfası (`/blog/nextjs-layout-nedir`), olmayan yazıda 404
  - Yazı kartları: görsel alan, kategori etiketi, tarih (`<time>`), "Yazıyı Oku" bağlantısı; 1/2/3 sütunlu duyarlı ızgara
  - `app/loading.tsx`: sayfa hazırlanırken gösterilen yükleniyor ekranı
  - Ana sayfaya Blog bağlantısı

- **6. Hafta:** Tailwind CSS ile responsive tasarım ve koyu tema
  - `app/layout.tsx`: bütün sayfalarda ortak menü (`flex items-center justify-between`, dar ekranda `flex-wrap`)
  - `app/components/OyunKarti.tsx`: kart stili tek bileşende (padding, köşe, gölge, hover, `dark:`); ana sayfa ve `/oyunlar` aynı bileşeni kullanır
  - `app/oyunlar/page.tsx`: responsive ızgara, telefonda 1, tablette 2, masaüstünde 3 sütun (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3`)
  - `app/components/TemaSaglayici.tsx`: tema context'i (`"use client"`, `createContext`, `useTema`); tema değişince `<html>`'e `dark` sınıfı eklenir ya da çıkarılır
  - `app/components/TemaButonu.tsx`: menüdeki 🌙/☀️ düğmesi
  - Tema tercihi `localStorage`'da saklanır; `app/layout.tsx`'teki küçük betik sayfa çizilmeden önce temayı uygular, yenilemede ekran beyaz yanıp sönmez (`lib/tema.ts`)
  - `app/blog/layout.tsx`: ana menü kök layout'a taşındığı için burada yalnızca blog alt başlığı kaldı (çift menü yok)
  - Ekran görüntüleri: `docs/hafta-06/` (375, 768 ve 1280 piksel genişlikte, açık ve koyu tema)
  - **Tailwind v4 farkı:** Ders notundaki `tailwind.config.js` içinde `darkMode: "class"` ayarı Tailwind v3'e aittir. Bu proje v4 kullandığı için yapılandırma dosyası yoktur; aynı ayar `app/globals.css` içinde `@custom-variant dark (&:where(.dark, .dark *));` satırıyla yapıldı.

- **7. Hafta:** Veri çekme ve API Route'ları
  - `lib/oyunlar.ts`: veri katmanı (tek kaynak). `oyunlariGetir(tur?)`, `oyunGetir(id)`, `oyunEkle(veri)` async fonksiyonları; veri şimdilik bellekte, her oyuna `id` eklendi
  - `app/api/oyunlar/route.ts`: `GET /api/oyunlar` (liste, `?tur=` filtresi) ve `POST /api/oyunlar` (ekleme; eksik alan → 400, başarı → 201)
  - `app/api/oyunlar/[id]/route.ts`: `GET /api/oyunlar/2` (tek oyun; olmayan id → 404). `params` bir Promise, `await` ile okunuyor
  - `app/actions.ts`: Server Action (`"use server"`) ile oyun ekleme; ekleme sonrası `revalidatePath("/oyunlar")`
  - `app/oyunlar/OyunEkleFormu.tsx`: `useState`/`onSubmit` olmadan, `action={oyunEkleEylemi}` ile çalışan form
  - `app/oyunlar/page.tsx` ve `app/page.tsx`: async sunucu bileşeni; veri kendi API'sine `fetch` atılmadan doğrudan `lib/oyunlar.ts`'ten alınıyor
  - `app/oyunlar/[id]/page.tsx`: oyun detay sayfası, olmayan oyunda `notFound()` → 404. Kartlardaki oyun adı bu sayfaya bağlantı
  - Ekran görüntüleri ve curl çıktıları: `docs/hafta-07/` (liste, form ile ekleme, detay, 404, API yanıtları, `curl-ciktilari.txt`)
  - **Ders notundan farklar:**
    - Alan adı ders notundaki `baslik` yerine önceki haftalardan gelen `ad`; kart da önceki haftalardaki `OyunKarti` bileşeni
    - Projede `next.config.ts` içinde `cacheComponents: true` açık (ders notu varsayılan modeli anlatıyor). Bu yüzden `/oyunlar` build'de statik üretiliyor ve yeni oyun eklenince `revalidatePath` ile yenileniyor. Detay sayfasında adresten okunan `params` `<Suspense>` içinde bekleniyor (3. haftadaki blog sayfasıyla aynı desen)
    - Next.js sayfaları ve API uçlarını ayrı paketlerde derlediği için bellekteki dizi `globalThis` üzerinde tutuluyor; aksi hâlde API'den eklenen oyun sayfada görünmüyordu. 9. haftada PostgreSQL'e geçince bu gerek kalkacak
    - API'den `POST` ile eklenen oyunlar da listede görünsün diye `POST` ucu da `revalidatePath` çağırıyor

  **API'yi denemek için** (`npm run dev` açıkken):

  ```bash
  curl http://localhost:3000/api/oyunlar
  curl "http://localhost:3000/api/oyunlar?tur=Bulmaca"
  curl -i http://localhost:3000/api/oyunlar/99   # 404
  curl -i -X POST http://localhost:3000/api/oyunlar \
    -H "Content-Type: application/json" \
    -d '{"ad":"Zindan Ustası","tur":"RPG","aciklama":"Zindanları keşfet."}'   # 201
  ```

> **Not:** 4. ve 5. haftanın ders notları depoya eklenmedi. 6. haftanın ihtiyaç duyduğu tema context'i (4. hafta konusu) ve `/oyunlar` sayfası (5. hafta konusu) bu haftada eklendi.

## Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın.

## Dönem Projesi

Qadro, oyunlaştırılmış spor eşleştirme uygulaması:
- Depo: https://github.com/Er4y33/qadro
- Canlı site: https://qadro-three.vercel.app