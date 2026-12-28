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

- **12. Hafta:** Kimlik doğrulama ve yetkilendirme: kayıt, giriş, oturum, oyuncu ve yönetici rolleri
  > 11. haftanın bölümü o haftanın hâliyle duruyor. 12. haftadan itibaren API anahtarı (`x-api-anahtari`) kalktı; yerini oturum ve rol aldı.
  - `lib/parola.ts`: scrypt (Node.js `crypto`) ile tuzlu parola hash'i (`tuz:hash`), `timingSafeEqual` ile karşılaştırma
  - `lib/oturum.ts`: `jose` ile HS256 imzalı JWT; çerez `httpOnly`, `secure` (canlıda), `sameSite: "lax"`, 7 gün. Çerezde yalnızca `kullaniciId` ve `rol` var
  - `lib/kullanicilar.ts`: kullanıcı deposu (bellekte, `globalThis`); `YONETICI_EPOSTA` ile kayıt olan yönetici olur. Bonus için `rolDegistir`
  - `lib/dal.ts`: veri erişim katmanı. `mevcutKullanici` (rolü **çerezden değil kayıttan** okur, yalnızca `id`, `ad`, `rol` döndürür), `girisGerekli`, `kimlikDogrula`
  - `lib/api.ts` → `yetkiKontrol(rol?)`: giriş yoksa 401, rol yetmiyorsa 403
  - `lib/semalar.ts` → `KayitSemasi` (ad 2–30, e-posta küçük harfe çevrilir, parola ≥ 8 + harf + rakam), `GirisSemasi`, `RolSemasi`
  - `app/hesap/actions.ts` + `HesapFormu.tsx`: kayıt, giriş, çıkış Server Action'ları (`useActionState`); parola forma geri gönderilmez, girişte hangi alanın yanlış olduğu söylenmez
  - `app/giris`, `app/kayit`, `app/profil` sayfaları. Profil ve `/gorevler/yeni` oturum okuduğu için `<Suspense>` içinde (`cacheComponents` açık)
  - Görev ekleme, güncelleme, silme yalnızca yönetici: `POST/PATCH/DELETE /api/gorevler` (`yetkiKontrol("yonetici")`), `gorevEkle` Server Action'ı ve `/gorevler/yeni` sayfası
  - `app/api/oturum/route.ts`: `GET` (kim giriş yapmış), `POST` (JSON ile giriş, çerez verir), `DELETE` (çıkış). Oyun istemcisi ya da mobil uygulama için
  - `proxy.ts`: **iyimser** ön kontrol. Yalnızca çerez imzasına bakar (`/profil`, `/gorevler/yeni`); asıl karar DAL'da. Proxy silinse de uygulama güvenli kalır
  - **Ödev:**

    | İstenen | Bizde |
    |---|---|
    | `tamamla` yalnızca giriş yapmışa açık, yoksa 401 | `yetkiKontrol()` (rol şartı yok) |
    | Aynı kullanıcı aynı görevi ikinci kez → 409, başka kullanıcı tamamlayabilir | `lib/tamamlamalar.ts`: kayıtlar kullanıcı başına tutulur. Veritabanında karşılığı `(kullanici_id, gorev_id)` bileşik anahtarlı ara tablo (9. hafta) |
    | Profilde tamamlanan görevler ve toplam XP | `/profil` → "Tamamladığın görevler · 60 XP" ve liste |
    | **Bonus:** `PATCH /api/kullanicilar/[id]` ile rol değiştirme | Yalnızca yönetici. Ayşe'nin eski çerezinde `rol: oyuncu` yazarken yönetici yapılınca hemen görev ekleyebildi (201); rol geri alınınca aynı çerezle 403 aldı (`curl-ciktilari.txt`, Bonus bölümü) |

  - curl çıktıları: `docs/hafta-12/curl-ciktilari.txt` (21 istek: 200, 201, 204, 400, 401, 403, 404, 409)
  - **Ders notundan farklar:**
    - `tamamla` artık gövdedeki `{ "oyuncu": "ayse" }`'yi okumuyor; oyuncu oturumdan geliyor. Gövdedeki ad herkesin başkası adına puan kazanmasına izin verirdi. 11. haftanın `TamamlaSemasi` kaldırıldı
    - `lib/oturum.ts`: `OTURUM_ANAHTARI` tanımlı değilse ya da 32 karakterden kısaysa uygulama açıkça hata verir. Ders notundaki kodda anahtar yoksa `TextEncoder().encode(undefined)` boş bir anahtar üretiyordu
    - `YONETICI_EPOSTA` küçük harfle karşılaştırılır (kayıtta e-posta küçük harfe çevrildiği için)
    - 7. haftanın `POST /api/oyunlar` ucu ve oyun ekleme Server Action'ı da yöneticiye kapatıldı. Proxy'deki API anahtarı kalkınca herkese açık kalacaktı
    - Bonus uçta yönetici kendi yöneticiliğini kaldıramaz (409): uygulama yöneticisiz kalmasın
    - Ders notundaki curl örneğindeki `{"baslik":"Boss yen","xp":100}` gövdesinde `zorluk` yok; 11. haftanın şemasında zorluk zorunlu olduğu için yönetici bile 400 alır. Çıktıda iki hâli de var

  **Denemek için:** proje köküne `.env.local` dosyası açın (Git'e girmez):

  ```bash
  OTURUM_ANAHTARI=   # openssl rand -base64 32 çıktısı
  YONETICI_EPOSTA=hoca@ornek.edu.tr
  ```

  Sunucuyu yeniden başlatın, `/kayit`'ta bu e-postayla kayıt olun (yönetici), sonra başka bir e-postayla (oyuncu). Veriler bellekte olduğu için sunucu yeniden başlayınca hesaplar silinir.

- **13. Hafta:** Full-stack entegrasyon ve güvenlik: PostgreSQL, yönetim paneli, liderlik tablosu
  > 12. haftanın bölümü o haftanın hâliyle duruyor. 13. haftadan itibaren kullanıcı, görev ve tamamlama verileri bellekte değil PostgreSQL'de; sunucu yeniden başlayınca silinmez.
  - **Bellekten PostgreSQL'e**
    - `db/sema.sql`: `kullanicilar`, `gorevler`, `tamamlamalar` tabloları ve iki örnek görev
    - `lib/db.ts`: bağlantı havuzu, tek sorgu için `sorgu`, transaction için `islem`. Kullanıcıdan gelen her değer `$1`, `$2` ile ayrı gönderilir
    - `lib/env.ts`: ortam değişkenleri açılışta Zod ile doğrulanır; `.env.example` hangi değişkenlerin gerektiğini gösterir
    - `lib/gorevler.ts` ve `lib/kullanicilar.ts`: fonksiyonların adları aynı kaldı, içleri SQL oldu. `lib/tamamlamalar.ts` yerine `lib/tamamlama.ts` geldi
  - **Ders uygulaması**
    - `/yonetim`: özet sayılar, görev tablosu (düzenle, aktif/pasif yap, sil); `/yonetim/gorevler/[id]`: düzenleme; `/yonetim/kullanicilar`: toplam XP ve rol değiştirme. Yetki düzende, her sayfada ve her eylemde kontrol edilir
    - `app/gorevler/TamamlaDugmesi.tsx`: form yalnızca görev id'sini gönderir; oyuncu oturumdan, XP veritabanından gelir
    - `lib/sinir.ts`: bir e-posta için 15 dakikada 5 hatalı denemeden sonra giriş durur (API'de 429, formda mesaj)
    - `loading.tsx` (`/gorevler`, `/yonetim`) ve `error.tsx` (kök, `/yonetim`): hata ekranı yalnızca hata kodunu gösterir, ayrıntı sunucu günlüğünde kalır
  - **Ödev:**

    | İstenen | Bizde |
    |---|---|
    | `/liderlik`: toplam XP'ye göre ilk 10, tek `SELECT` | `lib/tamamlama.ts` → `liderlikTablosu` (`JOIN`, `GROUP BY`, `ORDER BY`, `LIMIT`). Puan eşitse o puana önce ulaşan üstte. E-posta seçilmez |
    | Silme onayı, `confirm()` yok | `app/yonetim/SilDugmesi.tsx`: `useState` ile "Emin misin?" → "Evet, sil" / "Vazgeç" |
    | Son 24 saatte en fazla 5 görev, `gorevTamamla` içinde | Sınır aşılırsa API 429, düğmede açıklama. Aynı anda gelen istekler de sınırı aşamaz (aşağıda) |

  - **Günlük sınır neden transaction ve kilit istiyor?** Aynı görevin iki kez yazılmasını birincil anahtar engeller, ama "en fazla 5 satır" kuralını bir kısıt koruyamaz: aynı anda gelen istekler hepsi "4 görev var" görüp geçebilir. `gorevTamamla` önce oyuncunun satırını `SELECT … FOR UPDATE` ile kilitler, sonra sayar, sonra ekler; aynı oyuncunun istekleri sıraya girer. 20 farklı görev aynı anda gönderilerek denendi (her yöntem 20 tur, sınır 5):

    | Yöntem | Yazılan görev |
    |---|---|
    | Tek sorguda `count(*) < 5` | 9–14 |
    | Aynı sorguya `FOR UPDATE` eklemek | 9–14 (sayım, kilit beklenmeden önceki veriyi görüyor) |
    | Transaction: kilitle → say → ekle | her turda 5 |

  - curl çıktıları: `docs/hafta-13/curl-ciktilari.txt` (11 ve 12. hafta davranışları, SQL injection denemesi, günlük sınır, çift tıklama, giriş sınırı, proxy)
  - Ekran görüntüleri: `docs/hafta-13/`
  - **Ders notundan farklar:**
    - `gorevTamamla` pasif görevi olmayan görevden ayırır; 12. haftadaki 404 ve 409 yanıtları böylece korunur
    - `sema.sql` tekrar çalıştırılabilir: örnek görevleri yalnızca tablo boşsa ekler. Windows'ta `psql` Türkçe harfleri bozmasın diye dosyanın başında `SET client_encoding TO 'UTF8'` var
    - `lib/db.ts`: veritabanı durunca boştaki bağlantıların `error` olayı dinlenir; dinlenmezse Node.js süreci kapanır
    - Hatalı deneme, parola denetlenmeden önce sayılır: aynı anda gönderilen denemeler 5 sınırını aşamaz. Giriş başarılıysa sayaç sıfırlanır
    - `error.tsx`, nottaki `reset` yerine Next.js 16.4'ün belgesindeki `retry`'ı kullanır; veriyi yeniden ister
    - `cacheComponents` açık olduğu için yönetim düzeninde oturum okuyan kısım `<Suspense>` içinde. Düzen ve sayfa ayrı çizildiği için yönetim sayfaları da kendi `yoneticiGerekli()` kontrolünü yapar
    - "✓ Tamamlandı" yazısı `TamamlaDugmesi` içinde: ayrı olsaydı sayfa yenilenince "+10 XP kazandın!" mesajı da kaybolurdu
    - `idOku`, PostgreSQL `INTEGER` sınırını aşan id'leri de reddeder (400)
    - Şemadaki `ON DELETE CASCADE` yüzünden görev silinince ondan kazanılan XP de silinir; onay adımı bunu söyler ve pasif yapmayı önerir
    - Oyun listesi (`lib/oyunlar.ts`) bellekte kaldı; ders notu yalnızca kullanıcı, görev ve tamamlama verisini taşıyor
  - **Yapay zekâ kullanımı:** Bu haftanın planı, kodu, testleri ve belgeleri Claude desteğiyle hazırlandı. Plan ve tasarım kararlarının onayı, PostgreSQL kurulumu, commit'ler ve ekran görüntüleri Eray Çocuk'a ait.

  **Denemek için:** PostgreSQL'de `oyun` kullanıcısını ve `gorevdb` veritabanını oluşturun, `.env.example` dosyasını `.env.local` adıyla kopyalayıp kendi değerlerinizi yazın, sonra:

  ```bash
  npm install
  psql -h localhost -U oyun -d gorevdb -f db/sema.sql
  npm run dev
  ```

> **Not:** 4. ve 5. haftanın ders notları depoya eklenmedi. 6. haftanın ihtiyaç duyduğu tema context'i (4. hafta konusu) ve `/oyunlar` sayfası (5. hafta konusu) bu haftada eklendi.

## Çalıştırma

```bash
npm install
npm run dev
```

Tarayıcıda `http://localhost:3000` adresini açın. 13. haftadan itibaren çalışan bir PostgreSQL ve `.env.local` gerekir (`DATABASE_URL`, `OTURUM_ANAHTARI`, `YONETICI_EPOSTA`; 13. Hafta bölümüne bakın).

## Dönem Projesi

Qadro, oyunlaştırılmış spor eşleştirme uygulaması:
- Depo: https://github.com/Er4y33/qadro
- Canlı site: https://qadro-three.vercel.app