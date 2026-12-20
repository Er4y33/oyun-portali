# 9. Hafta — ER diyagramı (oyun platformu + envanter)

`sema.sql` ile birebir aynı: 7 tablo, 6 ilişki. GitHub bu diyagramı kendisi çizer.

- **PK** birincil anahtar, **FK** yabancı anahtar, **UK** tekil.
- `||--o{` bire-çok: soldaki bir kayda sağdaki sıfır ya da çok kayıt bağlanır.
- Çoka-çok ilişkiler (oyuncu ↔ rozet, oyuncu ↔ item) birer ara tabloyla iki bire-çok ilişkiye bölündü.

```mermaid
erDiagram
  oyuncular {
    integer id PK
    varchar kullanici_adi UK
    text eposta UK
    integer seviye "1–100"
    timestamptz olusturma_tarihi
  }
  oyunlar {
    integer id PK
    varchar baslik UK
    varchar tur
    text aciklama
  }
  skorlar {
    integer id PK
    integer oyuncu_id FK
    integer oyun_id FK
    integer puan ">= 0"
    timestamptz kayit_tarihi
  }
  rozetler {
    integer id PK
    varchar ad UK
    text aciklama
    boolean nadir
  }
  oyuncu_rozetleri {
    integer oyuncu_id PK, FK
    integer rozet_id PK, FK
    timestamptz kazanma_tarihi
  }
  itemlar {
    integer id PK
    varchar ad UK
    varchar tur
    numeric fiyat ">= 0"
  }
  envanter {
    integer oyuncu_id PK, FK
    integer item_id PK, FK
    integer adet ">= 0"
    timestamptz guncellenme
  }

  oyuncular ||--o{ skorlar : "kaydeder"
  oyunlar ||--o{ skorlar : "içinde"
  oyuncular ||--o{ oyuncu_rozetleri : "kazanır"
  rozetler ||--o{ oyuncu_rozetleri : "kazanılır"
  oyuncular ||--o{ envanter : "sahip olur"
  itemlar ||--o{ envanter : "bulunur"
```
