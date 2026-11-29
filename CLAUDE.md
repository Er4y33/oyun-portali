@AGENTS.md

# oyun-portali

Ogrenci: Eray Cocuk - 23020021023
Ders: Web Programlama - haftalik uygulamalar
Teknoloji: Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4

## Proje
- Bu depo yalnizca **haftalik ders odevleri** icin. Donem projesi (Qadro) ayri depoda; buraya Qadro kodu tasima.
- Hafta notlarini ben veririm. **Icerik uydurma**: ders notunda olmayan bir ozelligi kendiliginden ekleme, eklemen gerekiyorsa once sor.
- Ust kisimdaki `@AGENTS.md`: Next.js 16'nin kendi ajan kurallari (`next dev` yeniden yazar). Next.js API'si icin once `node_modules/next/dist/docs/` icindeki rehbere bak; egitim verindeki eski Next.js'e guvenme.

## Yapi
- `app/`: sayfalar, `app/components/` ortak bilesenler, `app/api/` route handler'lar, `app/actions.ts` Server Action'lar.
- `lib/`: veri katmani (`oyunlar.ts`, `yazilar.ts`, `tema.ts`). Sayfalar veriyi buradan alir, kendi API'sine fetch atmaz.
- Veri simdilik bellekte, `globalThis` uzerinde (9. haftada PostgreSQL'e gecilecek).
- Tailwind v4: `tailwind.config.js` yok; ayarlar `app/globals.css` icinde (`@custom-variant dark`).
- `next.config.ts` icinde `cacheComponents: true` acik; `params` bir Promise, `<Suspense>` deseni korunur.
- Dosya, bilesen ve degisken adlari Turkce (`OyunKarti`, `oyunlariGetir`), mevcut stile uy.

## Haftalik is akisi
1. Yeni hafta icin dal ac: `hafta-NN` (ornek: `hafta-07`).
2. Ders notundaki adimlari uygula; mevcut projeye uymayan yerde (alan adi, Tailwind surumu, Next surumu) projenin halini koru.
3. `README.md` icine "N. Hafta" bolumu ekle: degisen dosyalar ve kisa aciklama; ders notundan farklar ayri alt baslikta.
4. Ekran goruntuleri ve curl ciktilari `docs/hafta-NN/` altina (ekran goruntulerini ben alirim).
5. `npm run lint` ve `npm run build` hatasiz gecmeli.
6. Commit mesaji: `feat(hafta-07): ...`, `fix(tema): ...` bicimi, Turkce.

## Kurallar
- Degisiklikten once ne yapacagini anlat ve onay al.
- Commit'i ben atarim; sen ancak acik iznimle commit at. `main`'e push etme.
- `package.json` surum yukseltmelerini (Next, React) sormadan yapma.
- Dokunma: `node_modules/`, `.next/`, `next-env.d.ts`.
- Her gorevin sonunda "Ne yaptim" listesi yaz.
