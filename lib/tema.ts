/**
 * Tema tercihinin tarayıcıda (localStorage) saklandığı anahtar.
 * Hem sunucu bileşeni (app/layout.tsx'teki betik) hem istemci bileşeni (TemaSaglayici) kullandığı için
 * ayrı, "use client" içermeyen bir dosyada durur: "use client" dosyasından sunucuya sabit aktarılamaz.
 */
export const TEMA_ANAHTARI = "tema";
