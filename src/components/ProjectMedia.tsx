import Image from "next/image";
import type { ProjectRecord } from "@/lib/project-index";
import styles from "./gallery.module.css";

type Media = Pick<ProjectRecord, "name" | "preview" | "youtubeDemoId">;

export default function ProjectMedia({ project, detail = false, eager = detail }: {
  project: Media; detail?: boolean; eager?: boolean;
}) {
  const { preview, youtubeDemoId, name } = project;
  if (preview) {
    const src = (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + preview.path;
    const picture = <Image className={styles.originalImage} src={src} alt={preview.alt}
      width={1000} height={600} sizes="(min-width: 800px) 520px, 92vw" loading={eager ? "eager" : "lazy"} />;
    return <figure className={styles.projectMedia}>
      {detail ? <a href={src} target="_blank" rel="noreferrer" aria-label={`放大 ${name} 截图`}>{picture}</a> : picture}
      <figcaption>{preview.credit}{detail && <> · <a href={preview.licenseUrl} className="underline">授权说明 ↗</a></>}</figcaption>
    </figure>;
  }
  if (!youtubeDemoId) return null;
  return <figure className={styles.projectMedia}>
    <iframe className={styles.originalVideo} src={`https://www.youtube-nocookie.com/embed/${youtubeDemoId}`}
      title={`${name} · 作者原始演示`} loading="lazy" allowFullScreen
      referrerPolicy="strict-origin-when-cross-origin" allow="encrypted-media; picture-in-picture; fullscreen" />
    <figcaption>{name} · 作者原始演示</figcaption>
  </figure>;
}
