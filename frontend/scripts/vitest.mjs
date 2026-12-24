// Runs Vitest from a working directory with an upper-case drive letter.
// On Windows, a terminal opened at "c:\..." makes Vitest load two copies of itself
// ("Vitest failed to find the current suite"). Elsewhere this is a plain pass-through.
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";

const here = path.dirname(fileURLToPath(import.meta.url));
const upper = (p) => p.replace(/^[a-z]:/, (d) => d.toUpperCase());
const cwd = upper(path.resolve(here, ".."));
const bin = upper(path.join(cwd, "node_modules", "vitest", "vitest.mjs"));

const result = spawnSync(process.execPath, [bin, ...process.argv.slice(2)], { cwd, stdio: "inherit" });
process.exit(result.status ?? 1);
