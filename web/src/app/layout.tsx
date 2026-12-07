import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "职镜 JobMirror · AI 时代岗位任务诊断",
  description: "基于真实招聘数据，把岗位拆成任务，判断 AI 影响，给出转型方向。",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="zh-CN">
      <body className="antialiased min-h-screen flex flex-col">
        <header className="sticky top-0 z-20 border-b border-slate-200 bg-white/90 backdrop-blur">
          <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
            <Link href="/" className="flex items-center gap-2 font-semibold">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-brand text-white">镜</span>
              <span>职镜 <span className="text-slate-400 font-normal">JobMirror</span></span>
            </Link>
            <nav className="flex gap-5 text-sm text-slate-600">
              <Link href="/" className="hover:text-ink">岗位体检</Link>
              <Link href="/enterprise/" className="hover:text-ink">企业视图</Link>
              <Link href="/method/" className="hover:text-ink">方法与局限</Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-slate-200 py-6 text-center text-xs text-slate-400">
          职镜 JobMirror · 课程展示原型 · 数据为招聘平台抽样估计，结论仅供参考
        </footer>
      </body>
    </html>
  );
}
