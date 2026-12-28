"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { gorevOlustur } from "@/lib/gorevler";
import { GorevOlusturSemasi } from "@/lib/semalar";
import { mevcutKullanici } from "@/lib/dal";
import { gorevFormunuOku } from "@/lib/formlar";
import { idOku } from "@/lib/api";
import { GUNLUK_SINIR, gorevTamamla } from "@/lib/tamamlama";

/**
 * Server Action (11. hafta): useActionState ile kullanıldığı için ilk parametre önceki durum, ikincisi form verisi.
 * Döndürülen değer forma yeni durum olarak geri gelir: alan alan hata mesajları ve kullanıcının yazdıkları.
 * Server Action dışarıdan da çağrılabilen bir uçtur; bu yüzden doğrulama burada, sunucuda yapılır.
 * Route Handler (POST /api/gorevler) ile aynı şema ve aynı veri fonksiyonu kullanılır.
 */
export type FormDurumu = {
  hatalar?: Partial<Record<string, string[]>>;
  degerler?: Record<string, string>;
  mesaj?: string; // 12. hafta: alana bağlı olmayan hata (yetki yok)
};

export async function gorevEkle(_onceki: FormDurumu, formData: FormData): Promise<FormDurumu> {
  // 12. hafta: form yalnızca yöneticiye gösterilse de kontrol burada yapılır (Server Action dışarıdan çağrılabilir)
  const kullanici = await mevcutKullanici();
  if (kullanici?.rol !== "yonetici") return { mesaj: "Bu işlem için yönetici olmalısınız." };

  const ham = gorevFormunuOku(formData);
  const sonuc = GorevOlusturSemasi.safeParse({ ...ham, aktif: ham.aktif === "on" });
  if (!sonuc.success) {
    // Hataları ve girilen değerleri forma geri gönder (React form alanlarını sıfırladığı için)
    return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler: ham };
  }

  await gorevOlustur(sonuc.data);
  revalidatePath("/yonetim");
  revalidatePath("/gorevler");
  redirect("/gorevler"); // hata fırlatarak çalışır, try/catch içine konmaz
}

export type TamamlaDurumu = { mesaj?: string };

/**
 * Görevi tamamla (13. hafta). Kim olduğu oturumdan, kaç XP kazanacağı veritabanından gelir.
 * useActionState önceki durumu ve form verisini de gönderir; ikisine de ihtiyaç olmadığı için parametre olarak alınmaz.
 * gorevId bind ile bağlansa da istemciden gelir ve değiştirilebilir: önce sayı olduğu, sonra sorguda var ve aktif olduğu denetlenir.
 */
export async function tamamla(gorevId: number): Promise<TamamlaDurumu> {
  const kullanici = await mevcutKullanici();
  if (!kullanici) return { mesaj: "Önce giriş yapın." };

  const id = idOku(String(gorevId));
  if (id === null) return { mesaj: "Görev bulunamadı ya da aktif değil." };

  const sonuc = await gorevTamamla(kullanici.id, id);
  switch (sonuc.durum) {
    case "yok":
    case "pasif":
      return { mesaj: "Görev bulunamadı ya da aktif değil." };
    case "zaten":
      return { mesaj: "Bu görevi zaten tamamladın." };
    case "sinir":
      return { mesaj: `Günlük sınıra ulaştın: son 24 saatte en fazla ${GUNLUK_SINIR} görev tamamlayabilirsin.` };
    case "tamam":
      revalidatePath("/gorevler");
      revalidatePath("/liderlik");
      return { mesaj: `+${sonuc.xp} XP kazandın!` };
  }
}
