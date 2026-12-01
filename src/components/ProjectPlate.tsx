import Image from "next/image";
import { ArtMotifGraphic } from "./DesignCard";
import { CURATORIAL_GRADIENTS, type CuratorialGradient } from "@/lib/palettes";
import styles from "./gallery.module.css";

const tokyoIllustrations: Record<string, string> = {
  "nihongo-quest": "朱红色街角便利店与对话气泡",
  tomodesk: "靛蓝色纸模办公室和桌面电脑",
  "ai-banto": "酒红色歌舞伎剧场与入场券",
  echo: "绿松石色录音机与回声波纹",
};
const motifs = ["bauhaus", "orbital", "prism", "topography", "kinetic", "editorial"] as const;

export default function ProjectPlate({ editionId, slug, gradient, large = false, eager = large }: {
  editionId?: string; slug: string; large?: boolean; gradient?: CuratorialGradient; eager?: boolean;
}) {
  const art = editionId === "ai-companion-tokyo-2026" && tokyoIllustrations[slug];
  let seed = 0;
  for (const char of slug) seed = (seed * 31 + char.charCodeAt(0)) >>> 0;

  return <div className={styles.plate} data-large={large}>
    {art ? <Image
      src={`${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/editorial/tokyo/${slug}.webp`}
      alt={art} loading={eager ? "eager" : "lazy"} width={768} height={512} sizes="(min-width: 800px) 520px, 92vw"
      className={styles.illustration}
    /> : <div aria-hidden="true" className={`${styles.motif} bg-gradient-to-br ${gradient ?? CURATORIAL_GRADIENTS[seed % CURATORIAL_GRADIENTS.length]}`}>
      <ArtMotifGraphic motif={motifs[seed % motifs.length]} />
    </div>}
    <span className={styles.artCredit}>{art ? "策展插画" : "馆藏封面"}</span>
  </div>;
}
