"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { gorevOlustur } from "@/lib/gorevler";
import { GorevOlusturSemasi } from "@/lib/semalar";
import { mevcutKullanici } from "@/lib/dal";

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

  const ham = {
    baslik: String(formData.get("baslik") ?? ""),
    aciklama: String(formData.get("aciklama") ?? ""),
    xp: String(formData.get("xp") ?? ""),
    zorluk: String(formData.get("zorluk") ?? ""),
  };

  const sonuc = GorevOlusturSemasi.safeParse({ ...ham, aktif: formData.get("aktif") === "on" });
  if (!sonuc.success) {
    // Hataları ve girilen değerleri forma geri gönder (React form alanlarını sıfırladığı için)
    return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler: ham };
  }

  await gorevOlustur(sonuc.data);
  revalidatePath("/gorevler");
  redirect("/gorevler"); // hata fırlatarak çalışır, try/catch içine konmaz
}
