import type { ReactNode } from "react";
import Link from "next/link";
import { DetailFolioButton } from "./ProductBookmarkButton";
import ThemeToggleButton from "./ThemeToggleButton";

export default function SourceNavigation({ back, children }: {
  back?: { href: string; label: string }; children?: ReactNode;
}) {
  return (
    <nav aria-label="浏览导航" className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4 sm:py-5">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/" aria-label="SparkHub" className="flex items-baseline gap-2">
          <span className="self-center rounded-full border border-dark px-2 py-1 font-editorial text-xs italic">S</span>
          <strong className="font-editorial text-2xl">SparkHub</strong>
          <i className="hidden border-l border-border pl-2 font-editorial text-sm text-secondary sm:inline">Atelier</i>
        </Link>
        {back && <Link href={back.href} className="text-sm text-secondary hover:text-accent">← {back.label}</Link>}
        {children}
      </div>
      <div className="flex items-center gap-2"><DetailFolioButton /><ThemeToggleButton /></div>
    </nav>
  );
}
