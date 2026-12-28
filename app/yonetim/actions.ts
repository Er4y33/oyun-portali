"use server";

import * as z from "zod";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { idOku } from "@/lib/api";
import { yoneticiGerekli } from "@/lib/dal";
import { gorevFormunuOku } from "@/lib/formlar";
import { gorevGetir, gorevGuncelle, gorevSil } from "@/lib/gorevler";
import { rolDegistir } from "@/lib/kullanicilar";
import { GorevOlusturSemasi, RolSemasi } from "@/lib/semalar";
import type { FormDurumu } from "../gorevler/actions";

/**
 * Yönetim paneli eylemleri (13. hafta). Her eylem İLK İŞ olarak yetkiyi kontrol eder: düzendeki kontrol eylemleri kapsamaz,
 * çünkü Server Action sayfa açılmadan da çağrılabilir. bind ile gelen id de istemciden gelir; idOku ile denetlenir.
 */
function gorevSayfalariniYenile() {
  revalidatePath("/yonetim");
  revalidatePath("/gorevler");
}

export async function gorevDuzenle(id: number, _onceki: FormDurumu, formData: FormData): Promise<FormDurumu> {
  await yoneticiGerekli();
  const ham = gorevFormunuOku(formData);
  const sonuc = GorevOlusturSemasi.safeParse({ ...ham, aktif: ham.aktif === "on" });
  if (!sonuc.success) return { hatalar: z.flattenError(sonuc.error).fieldErrors, degerler: ham };

  const gorevId = idOku(String(id));
  const gorev = gorevId && (await gorevGuncelle(gorevId, sonuc.data));
  if (!gorev) return { mesaj: "Görev bulunamadı (silinmiş olabilir).", degerler: ham };

  gorevSayfalariniYenile();
  redirect("/yonetim");
}

export async function gorevDurumDegistir(id: number) {
  await yoneticiGerekli();
  const gorevId = idOku(String(id));
  const gorev = gorevId ? await gorevGetir(gorevId) : undefined;
  if (gorev) await gorevGuncelle(gorev.id, { aktif: !gorev.aktif });
  gorevSayfalariniYenile();
}

export async function gorevKaldir(id: number) {
  await yoneticiGerekli();
  const gorevId = idOku(String(id));
  if (gorevId) await gorevSil(gorevId);
  gorevSayfalariniYenile();
  revalidatePath("/liderlik"); // görevle birlikte kazanılan XP de silindi
}

export async function rolGuncelle(id: number, formData: FormData) {
  const ben = await yoneticiGerekli();
  const kullaniciId = idOku(String(id));
  if (!kullaniciId || kullaniciId === ben.id) return; // yönetici kendi rolünü düşüremez (panelde kimse kalmayabilir)

  const sonuc = RolSemasi.safeParse({ rol: formData.get("rol") });
  if (!sonuc.success) return; // listede olmayan bir değer elle gönderilmiş

  await rolDegistir(kullaniciId, sonuc.data.rol);
  revalidatePath("/yonetim/kullanicilar");
}
