import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, renameSync, rmSync } from 'node:fs';
import { join, resolve } from 'node:path';
import config from '../astro.config.mjs';

// Ordinary builds and PRs stay self-contained. Only the Pages job or an explicit
// comparison build needs the additional, immutable source revisions.
if (process.env.GITHUB_WORKFLOW !== 'Deploy to GitHub Pages' && !process.argv.includes('--local')) {
  process.exit(0);
}

const snapshots = {
  prod: '9fb61c80a087c911c1a0581dd8ef22a7080eb3ee',
  staging: '4a086350a93538d774d5f5995d6ceacdc04675c1',
  stagingv2: '4b662e4f5174bc9c055ba876ea6ae2535d511ee7',
};
const base = config.base.replace(/\/$/, '');
const git = (...args) => execFileSync('git', ['--no-pager', ...args], { maxBuffer: 16 * 1024 * 1024 });
function buildDependencies(file) {
  const { packages } = JSON.parse(readFileSync(file, 'utf8'));
  return Object.entries(packages).filter(([key, pkg]) => key && !pkg.dev)
    .map(([key, pkg]) => `${key}:${pkg.version}`).sort().join('\n');
}
const lock = buildDependencies('package-lock.json');

for (const [name, revision] of Object.entries(snapshots)) {
  const destination = resolve('dist', name);
  if (existsSync(destination)) throw new Error(`Reserved comparison path already exists: ${name}`);
  const type = execFileSync('git', ['cat-file', '--batch-check=%(objecttype)'],
    { input: `${revision}\n`, encoding: 'utf8' }).trim();
  if (type === `${revision} missing`) {
    git('fetch', '--no-tags', '--depth=1', 'origin', revision);
  } else if (type !== 'commit') {
    throw new Error(`Expected a commit for ${name}, got ${type}`);
  }

  const dir = mkdtempSync(resolve('.astro', `comparison-${name}-`));
  try {
    const source = git('archive', '--format=tar', revision, 'src', 'public', 'test',
      'package.json', 'package-lock.json', 'tsconfig.json', 'astro.config.mjs', 'vitest.build.config.ts');
    execFileSync('tar', ['-xf', '-', '-C', dir], { input: source });
    if (lock !== buildDependencies(join(dir, 'package-lock.json'))) {
      throw new Error(`${name} requires different dependencies; review the snapshot before publishing.`);
    }
    const env = { ...process.env, BASE_PATH: `${base}/${name}`, PUBLIC_CONSULTATION_ENDPOINT: '' };
    const options = { cwd: dir, env, stdio: 'inherit' };
    execFileSync(process.execPath, [resolve('node_modules/astro/astro.js'), 'build'], options);
    execFileSync(process.execPath, [resolve('node_modules/vitest/vitest.mjs'), 'run',
      '--config', 'vitest.build.config.ts'], options);
    renameSync(join(dir, 'dist'), destination);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}
