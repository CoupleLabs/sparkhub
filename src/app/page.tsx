import { splitCompetitionEditions } from "@/lib/project-index";
import { projectEditionSummaries } from "@/lib/project-catalog";
import ExhibitionClient from "@/components/ExhibitionClient";
import Footer from "@/components/Footer";
import { buildWebsiteJsonLd } from "@/lib/seo";

export default function Home() {
  const year = new Date().getUTCFullYear();
  const { current } = splitCompetitionEditions(projectEditionSummaries, year);
  const jsonLd = buildWebsiteJsonLd();

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ExhibitionClient indexedEditions={current} competitionYear={year}>
        <Footer />
      </ExhibitionClient>
    </>
  );
}
