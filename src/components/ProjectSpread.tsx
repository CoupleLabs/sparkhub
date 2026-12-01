import type { ReactNode } from "react";
import styles from "./gallery.module.css";

export default function ProjectSpread({ classification, name, visual, children }: {
  classification: string; name: string; visual?: ReactNode; children: ReactNode;
}) {
  return <header className={styles.spread}>
    <div className={styles.spreadText}>
      <p className={styles.eyebrow}>{classification}</p>
      <h1 className="font-editorial">{name}</h1>
      {children}
    </div>
    {visual && <div className={styles.spreadVisual}>{visual}</div>}
  </header>;
}
