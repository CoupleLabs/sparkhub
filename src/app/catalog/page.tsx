import ExhibitionClient from "@/components/ExhibitionClient";
import Footer from "@/components/Footer";
import { projectEditionSummaries } from "@/lib/project-catalog";
import { buildCanonicalUrl } from "@/lib/seo";

export const metadata = {
  title: "完整馆藏目录 | SparkHub",
  description: "检索和筛选 SparkHub 收录的赛事、作品、产品与设计信源。",
  alternates: { canonical: buildCanonicalUrl("/catalog") },
};

export default function Catalog() {
  return (
    <ExhibitionClient catalogView indexedEditions={projectEditionSummaries} competitionYear={new Date().getUTCFullYear()}>
      <Footer />
    </ExhibitionClient>
  );
}
