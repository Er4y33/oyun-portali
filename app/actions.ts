"use server";

import { revalidatePath } from "next/cache";
import { oyunEkle } from "@/lib/oyunlar";
import { mevcutKullanici } from "@/lib/dal";

/**
 * Server Action: "Yeni oyun ekle" formu bu fonksiyonu doğrudan çağırır, ayrı bir API ucu gerekmez.
 * Değerler formdaki girdilerin name öznitelikleriyle okunur. FormData'daki her değer metindir.
 * Not: Server Action dışarıdan da çağrılabilen bir sunucu ucudur; ayrıntılı girdi doğrulama 13. haftada.
 */
export async function oyunEkleEylemi(formData: FormData) {
  // 12. hafta: Server Action dışarıdan da çağrılabilir; form herkese görünse de oyunu yalnızca yönetici ekler
  if ((await mevcutKullanici())?.rol !== "yonetici") return;

  const ad = String(formData.get("ad") ?? "").trim();
  const tur = String(formData.get("tur") ?? "").trim();
  const aciklama = String(formData.get("aciklama") ?? "").trim();

  if (!ad || !tur) return; // basit doğrulama

  await oyunEkle({ ad, tur, aciklama });
  revalidatePath("/oyunlar"); // liste sayfasını yeni oyunla yeniden üret
  revalidatePath("/"); // ana sayfadaki oyun sayısı da güncellensin
}
