import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { oyunGetir } from "@/lib/oyunlar";

/** Oyun detay sayfası: /oyunlar/1, /oyunlar/2 … Sayfalarda da params bir Promise'tir. */

export async function generateMetadata({ params }: PageProps<"/oyunlar/[id]">): Promise<Metadata> {
  const { id } = await params;
  return { title: `${(await oyunGetir(Number(id)))?.ad ?? "Oyun bulunamadı"} | Oyun Portalı` };
}

export default function OyunDetaySayfasi({ params }: PageProps<"/oyunlar/[id]">) {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-6 py-12">
      <Link href="/oyunlar" className="text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400">
        ← Tüm oyunlar
      </Link>
      <Suspense fallback={<p className="mt-8 text-zinc-500">Yükleniyor…</p>}>
        <OyunIcerigi params={params} />
      </Suspense>
    </main>
  );
}

async function OyunIcerigi({ params }: { params: PageProps<"/oyunlar/[id]">["params"] }) {
  const { id } = await params;
  const oyun = await oyunGetir(Number(id));
  if (!oyun) notFound(); // olmayan oyun → 404 sayfası

  return (
    <article className="mt-8">
      <span className="text-6xl">{oyun.emoji}</span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight">{oyun.ad}</h1>
      <p className="mt-1 text-sm font-medium text-indigo-600 dark:text-indigo-400">Tür: {oyun.tur}</p>
      <p className="mt-4 text-lg text-zinc-700 dark:text-zinc-300">{oyun.aciklama || "Açıklama yok."}</p>
      <p className="mt-6 text-sm text-zinc-500">
        API karşılığı: <code className="rounded bg-zinc-100 px-1.5 py-0.5 dark:bg-zinc-800">/api/oyunlar/{oyun.id}</code>
      </p>
    </article>
  );
}
