import type { ReactNode } from "react";
import styles from "./atelier.module.css";

export default function AtelierCover({ eyebrow, title, children, plate }: {
  eyebrow: string; title: string; children: ReactNode; plate?: ReactNode;
}) {
  return <header className={styles.cover}>
    <div className={styles.copy}>
      <p className="font-mono-meta text-xs font-semibold text-accent">{eyebrow}</p>
      <h1 className="mt-4 break-words font-editorial text-4xl font-bold leading-[1.06] sm:text-6xl">{title}</h1>
      <div className="mt-5 space-y-4 text-sm leading-7 text-secondary">{children}</div>
    </div>
    {plate && <div className={styles.plate}>{plate}</div>}
  </header>;
}
