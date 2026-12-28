/**
 * Görev formunun alanlarını okur (13. hafta). "use server" dosyasında durmaz:
 * oradan dışa aktarılan her async fonksiyon dışarıdan çağrılabilen bir uç olur.
 */
export function gorevFormunuOku(formData: FormData) {
  return {
    baslik: String(formData.get("baslik") ?? ""),
    aciklama: String(formData.get("aciklama") ?? ""),
    xp: String(formData.get("xp") ?? ""),
    zorluk: String(formData.get("zorluk") ?? ""),
    aktif: formData.get("aktif") === "on" ? "on" : "",
  };
}
