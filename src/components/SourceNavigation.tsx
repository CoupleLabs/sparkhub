import Link from "next/link";
import { DetailFolioButton } from "./ProductBookmarkButton";
import ThemeToggleButton from "./ThemeToggleButton";

export default function SourceNavigation({ back }: { back?: { href: string; label: string } }) {
  return (
    <nav aria-label="浏览导航" className="flex flex-wrap items-center justify-between gap-3 border-b border-border py-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
        <Link href="/" className="font-editorial text-xl font-bold">SparkHub</Link>
        {back && <Link href={back.href} className="text-sm text-secondary hover:text-accent">← {back.label}</Link>}
      </div>
      <div className="flex items-center gap-2"><DetailFolioButton /><ThemeToggleButton /></div>
    </nav>
  );
}
