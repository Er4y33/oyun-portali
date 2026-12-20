import Link from "next/link";
import HesapFormu from "../hesap/HesapFormu";
import { girisYap } from "../hesap/actions";

export default function GirisSayfasi() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Giriş yap</h1>
      <HesapFormu eylem={girisYap} />
      <p className="text-sm">
        Hesabın yok mu?{" "}
        <Link href="/kayit" className="text-indigo-600 dark:text-indigo-400">
          Kayıt ol
        </Link>
      </p>
    </main>
  );
}
