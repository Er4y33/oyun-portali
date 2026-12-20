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
    -H "Content-Type: application/json" -H "x-api-anahtari: gizli-anahtar-123" \
    -d '{"ad":"Zindan Ustası","tur":"RPG","aciklama":"Zindanları keşfet."}'   # 201 (11. haftadan beri anahtar gerekli)
  ```

- **9. Hafta:** İlişkisel veritabanı ve PostgreSQL: oyun platformu veri modeli + envanter
  - `docs/hafta-09/sema.sql`: ders notundaki 5 tablo (`oyuncular`, `oyunlar`, `skorlar`, `rozetler`, `oyuncu_rozetleri`) ve teslim için 2 tablo: `itemlar`, `envanter`
  - `docs/hafta-09/ornek-veri.sql`: ders notundaki örnek veri + 3 item ve 4 envanter satırı
  - `docs/hafta-09/kisit-testleri.sql`: her biri hata vermesi gereken 9 komut (ders notundaki 4 + envanter için 5)
  - `docs/hafta-09/cikti.txt`: üç dosyanın çalıştırılmış çıktısı; her kısıt testinin PostgreSQL hata mesajı
  - `docs/hafta-09/er-diyagrami.md`: Mermaid ER diyagramı (7 tablo, 6 ilişki; GitHub'da çizilmiş görünür)
  - **Teslim: envanter tasarımı**

    | Karar | Neden |
    |---|---|
    | **İlişki türü: çoka-çok (N:M)** | Bir oyuncu birçok item'a sahip olabilir, bir item'a birçok oyuncu sahip olabilir. Çoka-çok ilişki doğrudan kurulamadığı için `envanter` ara tablosu onu iki bire-çok ilişkiye böler: `oyuncular 1:N envanter` ve `itemlar 1:N envanter`. Ara tablo ilişkinin kendi bilgisini de taşır: `adet` |
    | `PRIMARY KEY (oyuncu_id, item_id)` | Bileşik anahtar: aynı item bir oyuncunun envanterinde iki ayrı satır olamaz. Aynı item tekrar alınınca yeni satır değil, `ON CONFLICT ... DO UPDATE` ile adet artar (`ornek-veri.sql`) |
    | `adet integer CHECK (adet >= 0)` | Adet negatif olamaz. 0 geçerli: item kullanılıp bitti ama "daha önce sahipti" bilgisi kalır |
    | `fiyat numeric(10,2) CHECK (fiyat >= 0)` | Para kesin ondalık ister; `real`/`double precision` yuvarlama hatası yapar (ders notu, veri tipleri) |
    | `itemlar.ad UNIQUE` | Mağazada aynı adla iki item olmaz |
    | `oyuncu_id ... ON DELETE CASCADE` | Hesabını silen oyuncunun envanteri de silinir |
    | `item_id ... ON DELETE RESTRICT` | Birinin envanterinde duran item mağazadan silinemez (`cikti.txt`'deki son test) |
  - **Çalıştırma (psql):** `CREATE DATABASE oyun_platformu;` → `\c oyun_platformu` → `\i sema.sql` → `\i ornek-veri.sql` → `\i kisit-testleri.sql`
  - **Ders notundan fark:** `cikti.txt`, PostgreSQL'in tarayıcıda ve Node.js'te çalışan sürümü PGlite (PostgreSQL 19) ile üretildi. Ders notundaki Docker'da `postgres:18` ile aynı SQL aynı sonucu verir. Tabloları birleştiren sorgular (`JOIN`) ders notunda 10. haftaya bırakıldığı için sorgular tek tablodan

- **11. Hafta:** Next.js ile back-end: görev (quest) API'si
  - `lib/gorevler.ts`: görev veri katmanı (bellekte, `globalThis`); en üstte `import "server-only"`, istemci bileşenine import edilirse proje derlenmez
  - `lib/semalar.ts`: Zod 4 şemaları. Oluşturma (varsayılanlı), güncelleme (`partial()`, varsayılansız), liste sorgusu ve teslim için `TamamlaSemasi`. Aynı şema hem API'de hem Server Action'da kullanılır
  - `lib/api.ts`: tek biçimli hata yanıtı `{ hata: { mesaj, ayrinti? } }`, `dogrulamaHatasi`, bozuk JSON için `govdeOku`, `idOku`
  - `app/api/gorevler/route.ts`: `GET` (liste, `?zorluk=&aktif=` filtresi; geçersiz filtre → 400) ve `POST` (201 + `Location` başlığı)
  - `app/api/gorevler/[id]/route.ts`: `GET` (200/400/404), `PATCH` (yalnızca gönderilen alanlar), `DELETE` (204, gövdesiz)
  - `app/gorevler/actions.ts` + `app/gorevler/yeni/GorevFormu.tsx`: `useActionState` ile Server Action; hatalar her alanın altında gösterilir, yazılanlar silinmez, kaydedilirken düğme "Kaydediliyor…" olur; başarıda `revalidatePath` + `redirect`
  - `app/gorevler/page.tsx`: görev listesi, `/gorevler/yeni` bağlantısı
  - `proxy.ts`: `/api` altındaki yazma isteklerinde (POST, PATCH, DELETE) `x-api-anahtari` başlığı ister; okuma (GET) herkese açık. Anahtar `.env.local`'daki `API_ANAHTARI`'ndan okunur (Git'e girmez)
  - **Teslim:** `app/api/gorevler/[id]/tamamla/route.ts`, `POST /api/gorevler/[id]/tamamla`, gövde `{ "oyuncu": "ayse" }`
    - Gövde Zod ile doğrulanır; boş ya da yalnızca boşluktan oluşan oyuncu adı → 400
    - Görev yoksa 404, görev pasifse 409
    - Başarıda `{ oyuncu, kazanilanXp }`. XP görevin kaydından gelir; istemci gövdede `xp` gönderse bile dikkate alınmaz (curl çıktısında denendi)
  - Ekran görüntüleri ve curl çıktıları: `docs/hafta-11/`. `form-hatalari.png` (boş form, alan alan hata), `gorev-listesi.png` (form ile eklenen görev), `curl-1.png` ve `curl-2.png` (terminalde 200/401/400/200/404), `curl-ciktilari.txt` (ders notundaki testler, teslim ucunun 200/400/401/404/409 durumları, silme, geçersiz filtre/id/JSON)
  - **Ders notundan farklar:**
    - `proxy.ts`: ders notundaki koşul `anahtar !== process.env.API_ANAHTARI`, `.env.local` yoksa `undefined !== undefined` → yanlış olduğu için anahtarsız yazma isteğini geçiriyordu. Anahtar tanımlı değilse de istek reddedilecek şekilde düzeltildi
    - Proxy bütün `/api` yollarında çalıştığı için 7. haftadaki `POST /api/oyunlar` da artık anahtar istiyor (anahtarsız → 401). Aşağıdaki örnek buna göre güncellendi
    - Formda zorluk alanının altına da hata mesajı eklendi (ders notunda yalnızca başlık, açıklama ve XP'de vardı)
    - Renkler projenin 6. haftadaki paletine uyduruldu (`slate` yerine `zinc`, açık temada gri kenarlıklar)
    - 7. haftadaki puan sistemiyle birleştirme (isteğe bağlı) yapılmadı: bu depoda 7. haftanın skor/liderlik örneği yok

  **Denemek için:** proje köküne `.env.local` dosyası oluşturup içine `API_ANAHTARI=gizli-anahtar-123` yazın, sunucuyu yeniden başlatın:

  ```bash
  curl -i "http://localhost:3000/api/gorevler?zorluk=zor"
  curl -i -X POST http://localhost:3000/api/gorevler/2/tamamla \
    -H "Content-Type: application/json" -H "x-api-anahtari: gizli-anahtar-123" \
    -d '{"oyuncu":"ayse"}'   # 200 {"oyuncu":"ayse","kazanilanXp":50}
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