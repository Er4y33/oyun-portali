"use server";

import * as z from "zod";
import { redirect } from "next/navigation";
import { GirisSemasi, KayitSemasi } from "@/lib/semalar";
import { kullaniciBulEposta, kullaniciOlustur } from "@/lib/kullanicilar";
import { parolaHashle } from "@/lib/parola";
import { oturumOlustur, oturumSil } from "@/lib/oturum";
import { kimlikDogrula } from "@/lib/dal";
import { basarisizDeneme, denemeleriSifirla, engelliMi } from "@/lib/sinir";

/**
 * Hesap eylemleri (12. hafta): kayıt, giriş, çıkış. 11. haftadaki örüntü: Zod ile doğrula, hataları useActionState ile forma döndür.
 */
export type HesapDurumu = {
  hatalar?: Partial<Record<string, string[]>>;
  mesaj?: string;
  degerler?: { ad?: string; eposta?: string };
};

export async function kayitOl(_onceki: HesapDurumu, formData: FormData): Promise<HesapDurumu> {
  const ham = {
    ad: String(formData.get("ad") ?? ""),
    eposta: String(formData.get("eposta") ?? ""),
    parola: String(formData.get("parola") ?? ""),
  };
  const degerler = { ad: ham.ad, eposta: ham.eposta }; // parola asla geri gönderilmez

  const sonuc = KayitSemasi.safeParse(ham);
  if (!sonuc.success) return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler };

  const { ad, eposta, parola } = sonuc.data;
  if (await kullaniciBulEposta(eposta)) return { mesaj: "Bu e-posta ile kayıtlı bir hesap var.", degerler };

  let kullanici;
  try {
    kullanici = await kullaniciOlustur({ ad, eposta, parolaHash: await parolaHashle(parola) });
  } catch (e) {
    // 23505 = UNIQUE ihlali: aynı anda iki kayıt isteği gelirse veritabanı ikincisini reddeder (13. hafta)
    if ((e as { code?: string }).code === "23505") return { mesaj: "Bu e-posta ile kayıtlı bir hesap var.", degerler };
    throw e;
  }

  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  redirect("/profil");
}

export async function girisYap(_onceki: HesapDurumu, formData: FormData): Promise<HesapDurumu> {
  const ham = {
    eposta: String(formData.get("eposta") ?? ""),
    parola: String(formData.get("parola") ?? ""),
  };
  const degerler = { eposta: ham.eposta };

  const sonuc = GirisSemasi.safeParse(ham);
  if (!sonuc.success) return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler };

  const { eposta, parola } = sonuc.data;
  if (engelliMi(eposta)) return { mesaj: "Çok fazla hatalı deneme. 15 dakika sonra tekrar deneyin.", degerler };
  basarisizDeneme(eposta); // parola denetlenmeden önce sayılır: aynı anda gönderilen denemeler sınırı aşamaz

  const kullanici = await kimlikDogrula(eposta, parola);
  // Hangisinin yanlış olduğunu söylemiyoruz: e-posta mı, parola mı
  if (!kullanici) return { mesaj: "E-posta veya parola hatalı.", degerler };
  denemeleriSifirla(eposta);

  await oturumOlustur({ kullaniciId: kullanici.id, rol: kullanici.rol });
  redirect("/profil");
}

export async function cikisYap() {
  await oturumSil();
  redirect("/giris");
}
