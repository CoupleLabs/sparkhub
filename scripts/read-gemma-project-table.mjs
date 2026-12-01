import { readFile, stat } from "node:fs/promises";
import { pathToFileURL } from "node:url";

const header = "| Project | Code | Demo | Runtime | Summary |";
const section = "## 3. Community Projects Using LiteRT & LiteRT-LM";
const repoPath = /^\/[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+(?:\/compare\/[A-Za-z0-9_.-]+)?\/?$/;
function parseLink(cell) {
  const match = /^\[([^\]]+)\]\((https:\/\/[^\s()]+)\)$/.exec(cell);
  if (!match) throw new Error("Unexpected table link");
  const url = new URL(match[2]);
  if (url.username || url.password || url.port) throw new Error("Unexpected URL credentials or port");
  return { label: match[1], url: match[2] };
}

export function readGemmaProjectTable(markdown) {
  const lines = markdown.replace(/\r\n/g, "\n").split("\n");
  const sectionIndex = lines.indexOf(section);
  const headerIndex = lines.indexOf(header, sectionIndex + 1);
  if (sectionIndex < 0 || headerIndex < 0 || !/^\|[ :|-]+\|$/.test(lines[headerIndex + 1] ?? "")) {
    throw new Error("Gemma organizer table format changed");
  }
  const seen = new Set();
  const rows = [];
  for (const line of lines.slice(headerIndex + 2)) {
    if (!line.startsWith("|")) break;
    const cells = line.split("|").slice(1, -1).map(part => part.trim());
    if (cells.length !== 5 || !line.endsWith("|")) throw new Error("Unexpected Gemma table columns");
    const [title, code, demo, runtime] = cells;
    const name = /^\*\*(.+?)\*\*(?: .+)?$/.exec(title)?.[1]?.replaceAll("`", "");
    const award = / \*([^*]+)\*$/.exec(title)?.[1];
    const source = parseLink(code);
    const url = new URL(source.url);
    const key = url.pathname.toLowerCase().replace(/\/$/, "");
    if (!name || url.hostname !== "github.com" || !repoPath.test(url.pathname) || url.search || url.hash ||
      seen.has(key) || !["LiteRT", "LiteRT-LM", "LiteRT + LiteRT-LM"].includes(runtime)) {
      throw new Error("Invalid or duplicate organizer project");
    }
    seen.add(key);
    rows.push({ name, sourceUrl: source.url, runtime, ...(award ? { award } : {}),
      ...(demo === "—" ? {} : { demo: parseLink(demo) }) });
  }
  if (!rows.length) throw new Error("No organizer projects");
  return rows;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const [file, ...extra] = process.argv.slice(2);
    if (!file || extra.length) throw new Error("Usage: node scripts/read-gemma-project-table.mjs organizer-readme.md");
    const info = await stat(file);
    if (!info.isFile() || info.size > 1_000_000) throw new Error("Expected a local Markdown snapshot");
    const rows = readGemmaProjectTable(await readFile(file, "utf8"));
    process.stdout.write(JSON.stringify(rows, null, 2) + "\n");
  } catch (error) {
    process.stderr.write(error.message + "\n");
    process.exitCode = 1;
  }
}
