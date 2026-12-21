import Link from "next/link";
import { getClient } from "@/lib/auth";
import LogoutButton from "./LogoutButton";

export default async function Navbar() {
  const client = await getClient();
  const link = "rounded-lg px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-teal-700";
  return (
    <header className="sticky top-0 z-30 h-14 border-b border-slate-200/80 bg-white/90 backdrop-blur print:hidden">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-4">
        <Link href={client?.onboarded ? "/dashboard" : "/"} className="flex items-center gap-2 font-bold text-slate-900">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-gradient-to-br from-teal-500 to-indigo-600 text-white">◐</span>
          <span>Sükunət</span>
        </Link>
        <nav className="flex items-center gap-0.5 sm:gap-1">
          {client?.onboarded && (
            <>
              <Link href="/dashboard" className={link}>Panel</Link>
              <Link href="/aletler" className={link}>Alətlər</Link>
              <Link href="/hesabat" className={link}>Hesabat</Link>
            </>
          )}
          <Link href="/sos" className="rounded-lg bg-rose-50 px-3 py-1.5 text-sm font-semibold text-rose-700 hover:bg-rose-100">🆘<span className="hidden sm:inline"> Təcili kömək</span></Link>
          {client ? <LogoutButton /> : <Link href="/giris" className="rounded-lg bg-teal-600 px-3 py-1.5 text-sm font-semibold text-white hover:bg-teal-700">Daxil ol</Link>}
        </nav>
      </div>
    </header>
  );
}
