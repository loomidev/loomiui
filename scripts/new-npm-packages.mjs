// npm's trusted publishing can only publish to a package that already exists, so the
// Release workflow can't create a brand-new one. `pnpm release` runs this first: without
// it, every existing package would go out depending on ones nobody can install.
//
//   node scripts/new-npm-packages.mjs           list new packages; exits 1 if there are any
//   node scripts/new-npm-packages.mjs --claim   publish an empty 0.0.0 of each and let the
//                                               Release workflow publish to it (maintainers,
//                                               after `npm login`; npm 11.15 or newer)
import { execFileSync } from "node:child_process";
import { existsSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const packagesDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../packages");
const claim = process.argv.includes("--claim");

const packages = readdirSync(packagesDir)
  .map((dir) => path.join(packagesDir, dir, "package.json"))
  .filter((file) => existsSync(file))
  .map((file) => JSON.parse(readFileSync(file, "utf8")))
  .filter((pkg) => !pkg.private);

const missing = [];
await Promise.all(
  packages.map(async (pkg) => {
    const url = `https://registry.npmjs.org/${pkg.name.replace("/", "%2f")}`;
    const response = await fetch(url, { method: "HEAD" });
    if (response.status === 404) missing.push(pkg);
    else if (!response.ok) throw new Error(`npm answered ${response.status} for ${pkg.name}`);
  }),
);
missing.sort((a, b) => a.name.localeCompare(b.name));

if (missing.length === 0) {
  console.log(`All ${packages.length} packages exist on npm.`);
  process.exit(0);
}

if (!claim) {
  console.error(
    `Not on npm yet: ${missing.map((pkg) => pkg.name).join(", ")}\n` +
      "The Release workflow can't create them. A maintainer runs this once, then re-runs the release:\n" +
      "  npm login && node scripts/new-npm-packages.mjs --claim",
  );
  process.exit(1);
}

const npm = (args, cwd) => execFileSync("npm", args, { cwd, stdio: "inherit" });

for (const { name, description, license, repository } of missing) {
  const dir = mkdtempSync(path.join(os.tmpdir(), "loomi-claim-"));
  try {
    writeFileSync(
      path.join(dir, "package.json"),
      JSON.stringify({ name, version: "0.0.0", description, license, repository }, null, 2),
    );
    writeFileSync(
      path.join(dir, "README.md"),
      `# ${name}\n\nPlaceholder. The first real version comes with the next LoomiUI release.\n`,
    );
    npm(["publish", "--access", "public"], dir);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
for (const { name } of missing) {
  npm(
    // prettier-ignore
    ["trust", "github", name, "--repo", "loomidev/loomiui", "--file", "release.yml", "--env", "npm", "--allow-publish", "--yes"],
    os.tmpdir(),
  );
}
