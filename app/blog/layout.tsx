import Link from "next/link";

/**
 * Blog layout'u: /blog ile başlayan bütün sayfaları (/blog ve /blog/[slug]) saran ortak çerçeve.
 * Üstteki blog başlığı ve alttaki bilgi her blog sayfasında aynı kalır; sayfa değişince yalnızca {children} değişir.
 * Kök layout'un (app/layout.tsx) içinde çalışır: iç içe layout.
 */
export default function BlogLayout({ children }: LayoutProps<"/blog">) {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-zinc-50 text-zinc-900 dark:bg-zinc-950 dark:text-zinc-100">
      {/* Sitenin ana menüsü kök layout'ta; burada yalnızca blog bölümünün alt başlığı var (çift menü olmasın) */}
      <div className="border-b border-zinc-200 bg-white/80 dark:border-zinc-800 dark:bg-zinc-950/80">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
          <Link href="/blog" className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">
            📝 Blog
          </Link>
          <span className="text-xs text-zinc-500">Ders notları ve yazılar</span>
        </div>
      </div>

      <main className="flex-1">{children}</main>

      <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-500 dark:border-zinc-800">
        Web Programlama dersi · Oyun Portalı Blog
      </footer>
    </div>
  );
}
