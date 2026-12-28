-- 13. Hafta: görev uygulamasının tabloları (PostgreSQL)
-- Çalıştırma:  psql -h localhost -U oyun -d gorevdb -f db/sema.sql
-- Birden çok kez çalıştırılabilir: var olan tabloya dokunmaz, örnek görevleri yalnızca tablo boşsa ekler.

-- Windows'ta psql dosyayı varsayılan olarak WIN1254 sanır ve Türkçe harfleri bozar; dosya UTF-8
SET client_encoding TO 'UTF8';

CREATE TABLE IF NOT EXISTS kullanicilar (
  id          SERIAL PRIMARY KEY,
  ad          VARCHAR(30)  NOT NULL,
  eposta      VARCHAR(255) NOT NULL UNIQUE,
  parola_hash TEXT         NOT NULL,
  rol         VARCHAR(10)  NOT NULL DEFAULT 'oyuncu' CHECK (rol IN ('oyuncu', 'yonetici')),
  olusturma   TIMESTAMPTZ  NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS gorevler (
  id       SERIAL PRIMARY KEY,
  baslik   VARCHAR(60)  NOT NULL,
  aciklama VARCHAR(500) NOT NULL DEFAULT '',
  xp       INTEGER      NOT NULL CHECK (xp BETWEEN 5 AND 500),
  zorluk   VARCHAR(5)   NOT NULL CHECK (zorluk IN ('kolay', 'orta', 'zor')),
  aktif    BOOLEAN      NOT NULL DEFAULT true
);

-- Bir oyuncu bir görevi yalnızca bir kez tamamlayabilir: birincil anahtar bunu garanti eder.
-- xp tamamlama anındaki değerdir: görevin XP'si sonradan değişse de geçmiş puan değişmez.
-- ON DELETE CASCADE: görev silinince o görevden kazanılan XP de silinir (panelde silmeden önce uyarı çıkar).
CREATE TABLE IF NOT EXISTS tamamlamalar (
  kullanici_id INTEGER     NOT NULL REFERENCES kullanicilar(id) ON DELETE CASCADE,
  gorev_id     INTEGER     NOT NULL REFERENCES gorevler(id)     ON DELETE CASCADE,
  xp           INTEGER     NOT NULL,
  tarih        TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (kullanici_id, gorev_id)
);
CREATE INDEX IF NOT EXISTS tamamlamalar_gorev_idx ON tamamlamalar (gorev_id);

INSERT INTO gorevler (baslik, aciklama, xp, zorluk)
SELECT * FROM (VALUES
  ('İlk giriş',   'Platforma ilk kez giriş yap.', 10, 'kolay'),
  ('Quiz ustası', 'Bir quizi hatasız bitir.',     50, 'zor')
) AS ornek
WHERE NOT EXISTS (SELECT 1 FROM gorevler);
