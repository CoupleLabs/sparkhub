import { readFile, stat } from "node:fs/promises";
import { validateEdition } from "./validate-project-edition.mjs";

const [file, ...extra] = process.argv.slice(2).filter(arg => arg !== "--");
if (!file || extra.length) {
  process.stderr.write("Usage: npm run import:hackathon -- reviewed-edition.json\n");
  process.exitCode = 2;
} else {
  try {
    const info = await stat(file);
    if (!info.isFile() || info.size > 2_000_000) throw new Error("Expected a local JSON file up to 2 MB");
    const validated = validateEdition(JSON.parse(await readFile(file, "utf8")));
    for (const project of validated.projects) {
      if (project.preview) {
        const image = await stat("public" + project.preview.path);
        if (!image.isFile()) throw new Error(`Missing preview file: ${project.slug}`);
      }
    }
    process.stdout.write(JSON.stringify(validated, null, 2) + "\n");
  } catch (error) {
    process.stderr.write(error.message + "\n");
    process.exitCode = 1;
  }
}
