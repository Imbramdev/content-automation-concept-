import path from "node:path";
import { mkdirSync, writeFileSync, renameSync } from "node:fs";

const ROOT = process.cwd();

/** Runtime JSON store lives at <repo>/data/routes.json (gitignored). */
export const DATA_DIR = path.join(ROOT, "data");
export const ROUTES_FILE = path.join(DATA_DIR, "routes.json");

/** Write JSON atomically (tmp file + rename) so a crash can't leave a half file. */
export function atomicWriteJSON(file: string, data: unknown): void {
  mkdirSync(path.dirname(file), { recursive: true });
  const tmp = `${file}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, JSON.stringify(data, null, 2), "utf8");
  renameSync(tmp, file);
}
