import { spawnSync } from 'node:child_process';
import { readdir } from 'node:fs/promises';
import path from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

// Discovers every CSS file under src/ and compiles it with the Tailwind CSS CLI.
// Usage:
//   node scripts/build.mjs build [name-filter]   -> compile all (or matching) stylesheets
//   node scripts/build.mjs watch [name-filter]   -> watch all (or matching) stylesheets

const root = path.resolve(fileURLToPath(import.meta.url), '..', '..');
const srcDir = path.join(root, 'src');
const distDir = path.join(root, 'dist');

// Resolve the real Tailwind CLI entry and run it via node directly.
// NOTE: `require.resolve('@tailwindcss/cli/package.json')` resolves the
// package manifest (the package only exports "./package.json"), not the CLI
// entry, so read the bin path from the manifest instead.
const require = createRequire(import.meta.url);
const tailwindCliPkg = require.resolve('@tailwindcss/cli/package.json');
const tailwindCliPath = path.join(
  path.dirname(tailwindCliPkg),
  require(tailwindCliPkg).bin.tailwindcss
);

async function findCssFiles(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map(async (entry) => {
      const entryPath = path.join(dir, entry.name);
      if (entry.isDirectory()) return findCssFiles(entryPath);
      return entry.name.endsWith('.css') ? [entryPath] : [];
    })
  );
  return nested.flat();
}

function run(args) {
  const result = spawnSync(process.execPath, [tailwindCliPath, ...args], {
    cwd: root,
    stdio: 'inherit',
  });
  return result.status ?? 1;
}

const [mode = 'build', filter] = process.argv.slice(2);

if (!['build', 'watch'].includes(mode)) {
  console.error('Usage: node scripts/build.mjs [build|watch] [name-filter]');
  process.exit(1);
}

const cssFiles = (await findCssFiles(srcDir)).sort();
const targets = filter
  ? cssFiles.filter((file) => path.relative(srcDir, file).includes(filter))
  : cssFiles;

if (targets.length === 0) {
  console.error(`No CSS files matched filter "${filter}"`);
  process.exit(1);
}

if (mode === 'watch') {
  // One long-running watcher per stylesheet, all in parallel
  await Promise.all(
    targets.map((file) => {
      const rel = path.relative(srcDir, file);
      console.log(`watch: ${rel}`);
      return run(['-i', file, '-o', path.join(distDir, rel), '--watch']);
    })
  );
} else {
  // Sequential build so failures surface clearly; exit on first error
  for (const file of targets) {
    const rel = path.relative(srcDir, file);
    console.log(`build: ${rel}`);
    const status = run(['-i', file, '-o', path.join(distDir, rel)]);
    if (status !== 0) process.exit(status);
  }
  console.log(`Built ${targets.length} stylesheet${targets.length === 1 ? '' : 's'}.`);
}