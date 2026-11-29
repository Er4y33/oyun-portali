import Link from "next/link";
import OyunKarti from "./components/OyunKarti";
import { oyunlariGetir } from "@/lib/oyunlar";

/** Ana sayfa (sunucu bileşeni): tanıtım ve ilk oyunlar. Menü artık ortak layout'ta (app/layout.tsx). */
export default async function Home() {
  const oyunlar = await oyunlariGetir();
  const hazirOyunSayisi = oyunlar.filter((oyun) => oyun.durum === "hazir").length;

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 px-4 py-12 sm:px-6 sm:py-16">
      <section className="max-w-2xl">
        <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">🎮 Oyun Portalı</h1>
        <p className="mt-4 text-zinc-600 dark:text-zinc-400">
          Web Programlama dersi için hazırlanan küçük tarayıcı oyunları.{" "}
          {hazirOyunSayisi === 0
            ? "Oyunlar haftalar içinde tek tek eklenecek."
            : `${oyunlar.length} oyundan ${hazirOyunSayisi} tanesi oynanabilir.`}
        </p>
        <Link
          href="/oyunlar"
          className="mt-6 inline-block rounded-full bg-indigo-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-indigo-500"
        >
          Tüm oyunlar →
        </Link>
      </section>

      <ul className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
        {oyunlar.slice(0, 2).map((oyun) => (
          <li key={oyun.id}>
            <OyunKarti oyun={oyun} />
          </li>
        ))}
      </ul>
    </main>
  );
}
