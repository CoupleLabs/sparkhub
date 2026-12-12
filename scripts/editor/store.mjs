import { mkdir, open, readFile, rename, rm, writeFile } from "node:fs/promises";
import { join } from "node:path";

export const privateDir = ".sparkhub";

export async function readJson(file) {
  return JSON.parse(await readFile(file, "utf8"));
}

// One writer at a time. Don't hold a stale snapshot while another review is saved.
export async function updateStore(name, initial, action) {
  await mkdir(privateDir, { recursive: true, mode: 0o700 });
  const path = join(privateDir, name + ".json");
  const lock = await open(path + ".lock", "wx", 0o600);
  const temp = path + "." + process.pid + ".tmp";
  try {
    const data = await readJson(path).catch(error => {
      if (error.code === "ENOENT") return initial;
      throw error;
    });
    if (data.version !== initial.version) throw new Error("Unsupported local file version");
    const result = await action(data);
    await writeFile(temp, JSON.stringify(data, null, 2) + "\n", { mode: 0o600, flag: "wx" });
    await rename(temp, path);
    return result;
  } finally {
    await lock.close();
    await rm(path + ".lock", { force: true });
    await rm(temp, { force: true });
  }
}
