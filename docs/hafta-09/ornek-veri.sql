-- 9. Hafta: örnek veri. sema.sql'den sonra çalıştırın (\i ornek-veri.sql). id sütunlarını veritabanı üretir.

INSERT INTO oyuncular (kullanici_adi, eposta) VALUES
  ('ayse',   'ayse@ornek.com'),
  ('mehmet', 'mehmet@ornek.com');

INSERT INTO oyunlar (baslik, tur, aciklama) VALUES
  ('Uzay Avcısı',      'Aksiyon', 'Galaksiyi istilacılardan koru.'),
  ('Bulmaca Krallığı', 'Bulmaca', '100 bölümlük mantık macerası.');

INSERT INTO skorlar (oyuncu_id, oyun_id, puan) VALUES
  (1, 1, 1500), (1, 2, 900), (2, 1, 2100);

INSERT INTO rozetler (ad, aciklama, nadir) VALUES
  ('İlk Adım',  'İlk skorunu kaydet.',            false),
  ('Usta Avcı', 'Uzay Avcısında 2000 puanı geç.', true);

INSERT INTO oyuncu_rozetleri (oyuncu_id, rozet_id) VALUES
  (1, 1), (2, 1), (2, 2);

-- Teslim: envanter
INSERT INTO itemlar (ad, tur, fiyat) VALUES
  ('Lazer Tabancası', 'silah', 149.90),
  ('Kalkan',          'zırh',  75.50),
  ('Can İksiri',      'iksir', 9.99);

INSERT INTO envanter (oyuncu_id, item_id, adet) VALUES
  (1, 1, 1),   -- ayse: 1 lazer tabancası
  (1, 3, 5),   -- ayse: 5 can iksiri
  (2, 3, 2),   -- mehmet: 2 can iksiri (aynı item'a iki oyuncu sahip: çoka-çok)
  (2, 2, 0);   -- mehmet: kalkanı vardı, hepsini kullandı (adet 0 geçerli)

-- Aynı item tekrar alınınca yeni satır eklenmez, adet artar
INSERT INTO envanter (oyuncu_id, item_id, adet) VALUES (1, 3, 2)
  ON CONFLICT (oyuncu_id, item_id) DO UPDATE SET adet = envanter.adet + EXCLUDED.adet, guncellenme = now();
