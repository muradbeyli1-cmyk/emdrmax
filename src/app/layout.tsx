import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import Navbar from "@/components/Navbar";
import { getClient } from "@/lib/auth";
import { getAgeGroup } from "@/lib/scoring";
import "./globals.css";

export const metadata: Metadata = {
  title: "Sükunət · EMDR üslubunda şəfa proqramı",
  description:
    "Travma və içki/siqaret asılılığı üçün 16–20 seanslıq, ölçülə bilən, EMDR prinsiplərinə əsaslanan dəstəkləyici proqram. Hər seansda faizlə nəticə və imzalı hesabat.",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0f766e",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const client = await getClient();
  const senior = client ? getAgeGroup(client.age) === "senior" : false;
  return (
    <html lang="az" className={senior ? "senior" : undefined}>
      <body className="min-h-screen antialiased">
        <Navbar />
        <main>{children}</main>
        <footer className="mt-16 border-t border-slate-200 bg-white/60 py-8 text-center text-xs text-slate-500 print:hidden">
          <p className="mx-auto max-w-3xl px-4">
            Sükunət, EMDR prinsiplərinə əsaslanan dəstəkləyici proqramdır. Diaqnoz qoymur və lisenziyalı psixoloq/psixiatrın müalicəsini əvəz etmir.
            Təcili hallarda <b>112</b> nömrəsinə zəng edin.
          </p>
        </footer>
      </body>
    </html>
  );
}
