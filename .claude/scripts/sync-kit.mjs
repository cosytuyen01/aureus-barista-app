#!/usr/bin/env node
/**
 * Sync the shared agent kit between the template and a project built from it.
 * Rules come from .claude/kit-manifest.json of the template.
 *
 *   node .claude/scripts/sync-kit.mjs status <project> [--template <dir>]
 *   node .claude/scripts/sync-kit.mjs push   <project> [--template <dir>] [--write]
 *   node .claude/scripts/sync-kit.mjs pull   <project> --only <path>[,<path>…] [--template <dir>] [--write]
 *
 * status  kit files missing (A) / different (M) in the project, project-only files inside kit dirs (P),
 *         missing seed files (S)
 * push    template → project: write A + M kit files and missing seed files. Dry-run unless --write.
 * pull    project → template: copy the listed, reviewed paths back. Dry-run unless --write.
 *
 * Never deletes, never touches projectOwned paths, never commits.
 * --template defaults to the repo that contains this script.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

function parseArgs(argv) {
  const [command, project, ...rest] = argv;
  const options = { command, project, template: SCRIPT_ROOT, write: false, only: [] };
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg === '--write') options.write = true;
    else if (arg === '--template') options.template = path.resolve(rest[++i] ?? '');
    else if (arg === '--only') options.only = (rest[++i] ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    else throw new Error(`unknown argument: ${arg}`);
  }
  if (!['status', 'push', 'pull'].includes(command) || !project) {
    throw new Error('usage: sync-kit.mjs <status|push|pull> <project> [--template <dir>] [--only a,b] [--write]');
  }
  options.project = path.resolve(project);
  return options;
}

function loadManifest(templateRoot) {
  const file = path.join(templateRoot, '.claude', 'kit-manifest.json');
  if (!fs.existsSync(file)) throw new Error(`no kit manifest at ${file}`);
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

function matcher(patterns) {
  return (rel) =>
    patterns.some((pattern) => {
      if (pattern.startsWith('**/*.')) return rel.endsWith(pattern.slice(3));
      if (pattern.startsWith('**/')) {
        const name = pattern.slice(3).replace(/\/$/, '');
        return rel.split('/').includes(name);
      }
      return pattern.endsWith('/') ? rel.startsWith(pattern) : rel === pattern;
    });
}

function lstat(abs) {
  try {
    return fs.lstatSync(abs);
  } catch {
    return null;
  }
}

function walk(root, entry, isExcluded) {
  const stat = lstat(path.join(root, entry));
  if (!stat) return [];
  if (!stat.isDirectory()) return isExcluded(entry) ? [] : [entry];
  const out = [];
  for (const name of fs.readdirSync(path.join(root, entry))) {
    const rel = path.posix.join(entry.replace(/\/$/, ''), name);
    if (isExcluded(rel) || isExcluded(`${rel}/`)) continue;
    if (lstat(path.join(root, rel)).isDirectory()) out.push(...walk(root, `${rel}/`, isExcluded));
    else out.push(rel);
  }
  return out;
}

function sameContent(a, b) {
  const sa = lstat(a);
  const sb = lstat(b);
  if (!sa || !sb || sa.isSymbolicLink() !== sb.isSymbolicLink()) return false;
  if (sa.isSymbolicLink()) return fs.readlinkSync(a) === fs.readlinkSync(b);
  return fs.readFileSync(a).equals(fs.readFileSync(b));
}

function compare(templateRoot, projectRoot, manifest) {
  const isExcluded = matcher(manifest.exclude ?? []);
  const isOwned = matcher(manifest.projectOwned ?? []);
  const skip = (rel) => isExcluded(rel) || isOwned(rel);
  const templateFiles = new Set(manifest.kit.flatMap((entry) => walk(templateRoot, entry, skip)));
  const projectFiles = manifest.kit.flatMap((entry) => walk(projectRoot, entry, skip));

  const added = [];
  const modified = [];
  for (const rel of [...templateFiles].sort()) {
    const target = path.join(projectRoot, rel);
    if (!lstat(target)) added.push(rel);
    else if (!sameContent(path.join(templateRoot, rel), target)) modified.push(rel);
  }
  const projectOnly = projectFiles.filter((rel) => !templateFiles.has(rel)).sort();
  const seedMissing = (manifest.seed ?? [])
    .flatMap((entry) => (entry.endsWith('/') ? walk(templateRoot, entry, isExcluded) : [entry]))
    .filter((rel) => lstat(path.join(templateRoot, rel)) && !lstat(path.join(projectRoot, rel)));
  return { added, modified, projectOnly, seedMissing };
}

function copy(fromRoot, toRoot, rel, write) {
  if (!write) return;
  const source = path.join(fromRoot, rel);
  const target = path.join(toRoot, rel);
  fs.mkdirSync(path.dirname(target), { recursive: true });
  if (lstat(source).isSymbolicLink()) {
    if (lstat(target)) fs.rmSync(target, { recursive: true, force: true });
    fs.symlinkSync(fs.readlinkSync(source), target);
  } else {
    fs.copyFileSync(source, target);
  }
}

function printList(label, items, limit = 40) {
  console.log(`${label}: ${items.length}`);
  for (const item of items.slice(0, limit)) console.log(`  ${item}`);
  if (items.length > limit) console.log(`  … +${items.length - limit}`);
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.project === options.template) throw new Error('project and template are the same directory');
  const manifest = loadManifest(options.template);
  const result = compare(options.template, options.project, manifest);
  const mode = options.write ? 'WRITE' : 'DRY-RUN';
  console.log(`template: ${options.template}\nproject:  ${options.project}\n`);

  if (options.command === 'status') {
    printList('A  kit thiếu ở dự án', result.added);
    printList('M  kit khác template', result.modified);
    printList('P  chỉ dự án có (trong vùng kit — xem có nên pull)', result.projectOnly);
    printList('S  seed chưa có ở dự án', result.seedMissing);
    return;
  }

  if (options.command === 'push') {
    for (const rel of [...result.added, ...result.modified, ...result.seedMissing]) {
      copy(options.template, options.project, rel, options.write);
    }
    printList(`[${mode}] A thêm`, result.added);
    printList(`[${mode}] M ghi đè`, result.modified);
    printList(`[${mode}] S seed`, result.seedMissing);
    if (result.projectOnly.length) printList('Giữ nguyên (chỉ dự án có)', result.projectOnly, 15);
    if (!options.write) console.log('\nChạy lại với --write để ghi. Không commit.');
    return;
  }

  if (options.only.length === 0) throw new Error('pull needs --only <path>[,<path>…] (paths reviewed from `status`)');
  const isOwned = matcher(manifest.projectOwned ?? []);
  const isKit = matcher(manifest.kit);
  for (const rel of options.only) {
    if (isOwned(rel) || !isKit(rel)) {
      throw new Error(`not a kit path (or project-owned): ${rel}`);
    }
    if (!lstat(path.join(options.project, rel))) throw new Error(`missing in project: ${rel}`);
    copy(options.project, options.template, rel, options.write);
  }
  printList(`[${mode}] pull → template`, options.only);
  if (!options.write) console.log('\nChạy lại với --write để ghi. Không commit.');
}

try {
  main();
} catch (error) {
  console.error(`sync-kit: ${error.message}`);
  process.exit(1);
}
