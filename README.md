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