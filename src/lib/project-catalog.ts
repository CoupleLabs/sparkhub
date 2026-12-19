import summitAiFilm from "../content/hackathon-projects/1bfs-ai-film-award-2027.json";
import svaiffKorea from "../content/hackathon-projects/svaiff-korea-2026.json";
import impossibleFilm from "../content/hackathon-projects/impossible-film-festival-2026.json";
import astanaBuildDay from "../content/hackathon-projects/astana-claude-code-build-day-2026.json";
import filmCall from "../content/hackathon-projects/eucnff-ai-cinema-2026.json";
import fairground from "../content/hackathon-projects/fairground-animation-imagination-2026.json";
import atfAigcxchange from "../content/hackathon-projects/atf-aigcxchange-2026.json";
import eosMelbourne from "../content/hackathon-projects/eos-melbourne-2026.json";
import contextConnectedParis from "../content/hackathon-projects/context-connected-paris-2026.json";
import slapjam from "../content/hackathon-projects/slapjam-3-2026.json";
import roboInnovate from "../content/hackathon-projects/robo-innovate-2026.json";
import aiFilmFrontiers from "../content/hackathon-projects/ai-film-frontiers-2026.json";
import generathon from "../content/hackathon-projects/generathon-3-2026.json";
import generathonFour from "../content/hackathon-projects/generathon-4-2026.json";
import tipstatMemory from "../content/hackathon-projects/tipstat-memory-hack-2026.json";
import creativityAwards from "../content/hackathon-projects/ai-creativity-awards-2026.json";
import physicalAIParis from "../content/hackathon-projects/physical-ai-paris-2026.json";
import tripothon from "../content/hackathon-projects/tripothon-s1-2026.json";
import { projectPath } from "./project-index";
import metaGlobal from "../content/hackathon-projects/meta-global-ai-developer-hackathon-2026.json";
import figmaMakeathon from "../content/hackathon-projects/figma-make-a-thon-mar-2026.json";
import tokyo from "../content/hackathon-projects/ai-companion-tokyo-2026.json";
import zurich from "../content/hackathon-projects/genai-zurich-2026.json";
import buildDay from "../content/hackathon-projects/claude-opus-48-build-day-2026.json";
import appleAwards from "../content/hackathon-projects/apple-design-awards-2026.json";
import fashion from "../content/hackathon-projects/firefly-ai-fashion-lab-2026.json";
import aie from "../content/hackathon-projects/aie-code-summit-2026.json";
import husky from "../content/hackathon-projects/huskyhack-toronto-2026.json";
import gemma from "../content/hackathon-projects/gemma-hardware-hackathon-2026.json";
import vexo from "../content/hackathon-projects/vexohacks-2026.json";
import type { ProjectEdition, ProjectEditionSummary } from "./project-index";

export const projectEditions: ProjectEdition[] = [svaiffKorea, summitAiFilm, impossibleFilm, astanaBuildDay, filmCall, fairground, atfAigcxchange, eosMelbourne, contextConnectedParis, aiFilmFrontiers, creativityAwards, physicalAIParis, tipstatMemory, vexo, gemma, aie, husky, tokyo, zurich, buildDay, appleAwards, fashion, figmaMakeathon, metaGlobal, tripothon, generathon, generathonFour, slapjam, roboInnovate] as ProjectEdition[];
export const projectEditionSummaries: ProjectEditionSummary[] = projectEditions.map(({ id, name, date, endDate, dateBasis, kind, projects }) => ({ id, name, date, endDate, dateBasis, kind, projectCount: projects.length }));
export const getProjectEdition = (id: string) => projectEditions.find(edition => edition.id === id);

export const searchableProjects = projectEditions.flatMap(edition =>
  edition.projects.map(({ slug, name, tags, summary, sourceUrl, demoUrl, preview }) => ({
    path: projectPath(edition.id, slug), editionName: edition.name, name, tags, summary, sourceUrl, demoUrl, preview,
  }))
);
