import type { Metadata } from "next";
import Link from "next/link";
import "@fontsource-variable/archivo/wdth.css";
import "@fontsource/ibm-plex-sans/400.css";
import "@fontsource/ibm-plex-sans/500.css";
import "@fontsource/ibm-plex-mono/400.css";
import "./globals.css";

export const metadata: Metadata = {
  title: "JobMirror",
  description: "See which parts of your job software can already do, based on 1.3 million real job postings.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col">
        <header className="sticky top-0 z-30 border-b border-line/70 bg-paper/75 backdrop-blur-md">
          <div className="mx-auto flex h-12 max-w-[1120px] items-center justify-between px-6 text-[13px]">
            <Link href="/" className="serif text-[19px] leading-none">Job<span className="text-accent">Mirror</span></Link>
            <nav className="flex gap-5 text-mute md:gap-7">
              <Link href="/explore/" className="hover:text-ink">Explore</Link>
              <Link href="/you/" className="hover:text-ink">For you</Link>
              <Link href="/employers/" className="hover:text-ink">For employers</Link>
              <Link href="/method/" className="hover:text-ink">Method</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="mt-24 border-t border-line">
          <div className="mx-auto flex max-w-[1120px] flex-col gap-2 px-6 py-8 text-[12px] text-faint md:flex-row md:justify-between">
            <span>JobMirror. Digital Economics, Fall 2026.</span>
            <span>Photography from Unsplash.</span>
          </div>
        </footer>
      </body>
    </html>
  );
}
