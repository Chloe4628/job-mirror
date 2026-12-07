import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource-variable/inter-tight";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobMirror",
  description: "See which parts of your job software can already do, based on 420,000 real job postings.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/80 backdrop-blur-md">
          <div className="mx-auto flex h-12 max-w-[1120px] items-center justify-between px-6 text-[13px]">
            <Link href="/" className="serif text-[22px] leading-none tracking-tight">JobMirror</Link>
            <nav className="flex gap-7 text-mute">
              <Link href="/#roles" className="hover:text-ink">Roles</Link>
              <Link href="/employers/" className="hover:text-ink">For employers</Link>
              <Link href="/method/" className="hover:text-ink">Method</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-24 border-t border-line">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-2 px-6 py-8 text-[12px] text-faint md:flex-row md:justify-between">
            <span>JobMirror. A course prototype, Digital Economics, Fall 2026.</span>
            <span>Figures are estimates from a sample of postings. Photography from Unsplash.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
