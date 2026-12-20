-- 9. Hafta: Oyun platformu veri modeli (PostgreSQL)
-- Çalıştırma (psql):  CREATE DATABASE oyun_platformu;  \c oyun_platformu  \i sema.sql
-- Yabancı anahtarın gösterdiği tablo önce oluşturulur; sıralama bu yüzden önemlidir.

-- ── Ders notundaki model (5 tablo) ───────────────────────────────────────
CREATE TABLE oyuncular (
  id               integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  kullanici_adi    varchar(30) NOT NULL UNIQUE,
  eposta           text        NOT NULL UNIQUE,
  seviye           integer     NOT NULL DEFAULT 1 CHECK (seviye BETWEEN 1 AND 100),
  olusturma_tarihi timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE oyunlar (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  baslik   varchar(100) NOT NULL UNIQUE,
  tur      varchar(30)  NOT NULL,
  aciklama text
);

CREATE TABLE skorlar (
  id           integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  oyuncu_id    integer     NOT NULL REFERENCES oyuncular(id) ON DELETE CASCADE,
  oyun_id      integer     NOT NULL REFERENCES oyunlar(id)   ON DELETE CASCADE,
  puan         integer     NOT NULL CHECK (puan >= 0),
  kayit_tarihi timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE rozetler (
  id       integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ad       varchar(50) NOT NULL UNIQUE,
  aciklama text        NOT NULL,
  nadir    boolean     NOT NULL DEFAULT false
);

CREATE TABLE oyuncu_rozetleri (
  oyuncu_id      integer     NOT NULL REFERENCES oyuncular(id) ON DELETE CASCADE,
  rozet_id       integer     NOT NULL REFERENCES rozetler(id)  ON DELETE CASCADE,
  kazanma_tarihi timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (oyuncu_id, rozet_id)
);

-- ── Teslim: oyun envanteri ───────────────────────────────────────────────
-- İlişki: oyuncular ↔ itemlar ÇOKA-ÇOK (N:M).
--   Bir oyuncu birçok farklı item'a sahip olabilir; bir item'a birçok oyuncu sahip olabilir.
--   Çoka-çok ilişki doğrudan kurulamaz; "envanter" ara tablosu onu iki bire-çok ilişkiye böler
--   (oyuncular 1:N envanter, itemlar 1:N envanter). Ara tablo ilişkinin kendi bilgisini de taşır: adet.

-- Mağazadaki item'lar
CREATE TABLE itemlar (
  id    integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  ad    varchar(50)   NOT NULL UNIQUE,               -- aynı adla iki item olmaz
  tur   varchar(30)   NOT NULL,                      -- ör. silah, zırh, iksir
  fiyat numeric(10,2) NOT NULL CHECK (fiyat >= 0)    -- para: kesin ondalık (real/double yuvarlama hatası yapar)
);

-- Hangi oyuncunun hangi item'dan kaç adet sahip olduğu
CREATE TABLE envanter (
  oyuncu_id     integer     NOT NULL REFERENCES oyuncular(id) ON DELETE CASCADE,  -- hesap silinince envanteri de silinir
  item_id       integer     NOT NULL REFERENCES itemlar(id)   ON DELETE RESTRICT, -- birinin envanterindeki item mağazadan silinemez
  adet          integer     NOT NULL DEFAULT 1 CHECK (adet >= 0),                 -- adet negatif olamaz
  guncellenme   timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (oyuncu_id, item_id)  -- bileşik anahtar: aynı item bir oyuncunun envanterinde iki ayrı satır olamaz
);
