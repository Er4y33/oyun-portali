import Link from "next/link";
import HesapFormu from "../hesap/HesapFormu";
import { kayitOl } from "../hesap/actions";

export default function KayitSayfasi() {
  return (
    <main className="mx-auto w-full max-w-5xl space-y-4 p-6">
      <h1 className="text-2xl font-bold">Kayıt ol</h1>
      <HesapFormu eylem={kayitOl} kayit />
      <p className="text-sm">
        Hesabın var mı?{" "}
        <Link href="/giris" className="text-indigo-600 dark:text-indigo-400">
          Giriş yap
        </Link>
      </p>
    </main>
  );
}
