-- 9. Hafta: kısıt testleri. Her komut HATA vermelidir; hata mesajı hangi kısıtın devreye girdiğini söyler.

-- Ders notundaki testler
INSERT INTO skorlar (oyuncu_id, oyun_id, puan) VALUES (99, 1, 500);                 -- yabancı anahtar
INSERT INTO skorlar (oyuncu_id, oyun_id, puan) VALUES (1, 1, -10);                  -- CHECK (puan >= 0)
INSERT INTO oyuncular (kullanici_adi, eposta) VALUES ('ayse2', 'ayse@ornek.com');   -- UNIQUE (eposta)
INSERT INTO oyuncu_rozetleri (oyuncu_id, rozet_id) VALUES (1, 1);                   -- bileşik birincil anahtar

-- Teslim: envanter kısıtları
INSERT INTO envanter (oyuncu_id, item_id, adet) VALUES (1, 1, -3);                  -- CHECK (adet >= 0)
INSERT INTO envanter (oyuncu_id, item_id, adet) VALUES (1, 1, 2);                   -- bileşik PK: aynı item ikinci satır olamaz
INSERT INTO envanter (oyuncu_id, item_id, adet) VALUES (1, 99, 1);                  -- yabancı anahtar: olmayan item
INSERT INTO itemlar (ad, tur, fiyat) VALUES ('Bozuk Kılıç', 'silah', -5);           -- CHECK (fiyat >= 0)
DELETE FROM itemlar WHERE ad = 'Can İksiri';                                         -- ON DELETE RESTRICT: envanterde var
