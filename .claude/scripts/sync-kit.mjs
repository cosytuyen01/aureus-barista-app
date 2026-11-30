#!/usr/bin/env node
/**
 * Sync shared files between the template and a project built from it.
 * Rules come from .claude/kit-manifest.json of the template, or the profile given by
 * --manifest <path inside the template> (e.g. .claude/kit-manifest.be-shared.json for a
 * backend that only takes the stack-agnostic part of the kit).
 *
 *   node .claude/scripts/sync-kit.mjs status <project> [--code] [--template <dir>] [--all]
 *   node .claude/scripts/sync-kit.mjs push   <project> [--code] [--only a,b] [--template <dir>] [--write]
 *   node .claude/scripts/sync-kit.mjs pull   <project> [--code] --only a,b [--force] [--template <dir>] [--write]
 *   node .claude/scripts/sync-kit.mjs diff   <project> [--code] --only <path> [--template <dir>]
 *
 * Scope: agent kit (.claude/ + doc templates) by default; `--code` = shared src/ (manifest.code).
 *
 * A file that differs is classified from both repos' git history:
 *   BEHIND    project still has an older committed version of the template file → push is safe
 *   AHEAD     template still has an older committed version of the project file → pull is safe
 *   DIVERGED  both sides changed (or no shared history)                         → merge by hand
 *
 * push   writes missing (A) + BEHIND files (+ missing seed). `--only` also writes the listed
 *        AHEAD/DIVERGED files — use it after reviewing `diff`.
 * pull   copies the listed files project → template. Refuses BEHIND (would regress the
 *        template) unless --force.
 * Dry-run unless --write. Never deletes, never touches projectOwned paths, never commits.
 * --template defaults to the repo that contains this script.
 * --manifest defaults to .claude/kit-manifest.json; a profile without a "code" section
 *            rejects --code, so shared src/ never reaches a project of another stack.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SCRIPT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const HISTORY_DEPTH = 100;
const COMMANDS = ['status', 'push', 'pull', 'diff'];

function parseArgs(argv) {
  const [command, project, ...rest] = argv;
  const options = { command, project, template: SCRIPT_ROOT, manifest: '', write: false, only: [], code: false, force: false, all: false };
  for (let i = 0; i < rest.length; i += 1) {
    const arg = rest[i];
    if (arg === '--write') options.write = true;
    else if (arg === '--code') options.code = true;
    else if (arg === '--force') options.force = true;
    else if (arg === '--all') options.all = true;
    else if (arg === '--template') options.template = path.resolve(rest[++i] ?? '');
    else if (arg === '--manifest') options.manifest = rest[++i] ?? '';
    else if (arg === '--only') options.only = (rest[++i] ?? '').split(',').map((p) => p.trim()).filter(Boolean);
    else throw new Error(`unknown argument: ${arg}`);
  }
  if (!COMMANDS.includes(command) || !project) {
    throw new Error('usage: sync-kit.mjs <status|push|pull|diff> <project> [--code] [--only a,b] [--force] [--template <dir>] [--manifest <file>] [--write]');
  }
  options.project = path.resolve(project);
  return options;
}

function loadManifest(templateRoot, code, manifestPath) {
  const file = path.resolve(templateRoot, manifestPath || path.join('.claude', 'kit-manifest.json'));
  if (!file.startsWith(templateRoot + path.sep)) throw new Error('--manifest must point inside the template');
  if (!fs.existsSync(file)) throw new Error(`no kit manifest at ${file}`);
  const manifest = JSON.parse(fs.readFileSync(file, 'utf8'));
  if (!code) return { ...manifest, label: 'kit' };
  if (!manifest.code?.include) throw new Error(`${path.basename(file)} has no "code" section`);
  return {
    label: 'code',
    kit: manifest.code.include,
    seed: [],
    projectOwned: manifest.code.projectOwned ?? [],
    exclude: [...(manifest.exclude ?? []), ...(manifest.code.exclude ?? [])],
  };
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

function readEntry(abs) {
  const stat = lstat(abs);
  if (!stat) return null;
  return stat.isSymbolicLink() ? Buffer.from(fs.readlinkSync(abs)) : fs.readFileSync(abs); // git stores a symlink as its target
}

function sameContent(a, b) {
  const ca = readEntry(a);
  const cb = readEntry(b);
  return ca !== null && cb !== null && ca.equals(cb);
}

function git(root, args) {
  try {
    return execFileSync('git', args, { cwd: root, stdio: ['ignore', 'pipe', 'ignore'], maxBuffer: 64 * 1024 * 1024 });
  } catch {
    return null;
  }
}

/** True when `content` equals some committed version of `rel` in `root`'s history. */
function inHistory(root, rel, content) {
  const log = git(root, ['log', `-n${HISTORY_DEPTH}`, '--format=%H', '--', rel]);
  if (!log) return false;
  for (const sha of log.toString().split('\n').filter(Boolean)) {
    const blob = git(root, ['show', `${sha}:${rel}`]);
    if (blob && blob.equals(content)) return true;
  }
  return false;
}

function classify(templateRoot, projectRoot, rel) {
  const t = readEntry(path.join(templateRoot, rel));
  const p = readEntry(path.join(projectRoot, rel));
  if (inHistory(templateRoot, rel, p)) return 'BEHIND';
  if (inHistory(projectRoot, rel, t)) return 'AHEAD';
  return 'DIVERGED';
}

function compare(templateRoot, projectRoot, manifest) {
  const isExcluded = matcher(manifest.exclude ?? []);
  const isOwned = matcher(manifest.projectOwned ?? []);
  const skip = (rel) => isExcluded(rel) || isOwned(rel);
  const templateFiles = new Set(manifest.kit.flatMap((entry) => walk(templateRoot, entry, skip)));
  const projectFiles = manifest.kit.flatMap((entry) => walk(projectRoot, entry, skip));

  const result = { added: [], BEHIND: [], AHEAD: [], DIVERGED: [], same: 0 };
  for (const rel of [...templateFiles].sort()) {
    const target = path.join(projectRoot, rel);
    if (!lstat(target)) result.added.push(rel);
    else if (sameContent(path.join(templateRoot, rel), target)) result.same += 1;
    else result[classify(templateRoot, projectRoot, rel)].push(rel);
  }
  result.projectOnly = projectFiles.filter((rel) => !templateFiles.has(rel)).sort();
  result.seedMissing = (manifest.seed ?? [])
    .flatMap((entry) => (entry.endsWith('/') ? walk(templateRoot, entry, isExcluded) : [entry]))
    .filter((rel) => lstat(path.join(templateRoot, rel)) && !lstat(path.join(projectRoot, rel)));
  return result;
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
  if (items.length > limit) console.log(`  … +${items.length - limit} (thêm --all để xem hết)`);
}

function assertInScope(manifest, rel) {
  const isOwned = matcher(manifest.projectOwned ?? []);
  const inScope = matcher(manifest.kit);
  if (isOwned(rel) || !inScope(rel)) throw new Error(`not a ${manifest.label} path (or project-owned): ${rel}`);
}

function afterWriteHints(options) {
  if (!options.write) {
    console.log('\nChạy thử — thêm --write để ghi. Không commit.');
    return;
  }
  const where = options.command === 'pull' ? 'template' : 'dự án';
  console.log(`\nĐã ghi. Kiểm ở ${where} trước khi commit:`);
  if (options.code) {
    console.log('  pnpm exec tsc --noEmit --incremental false   # chỗ gọi bị vỡ khi đổi props / export');
    console.log('  pnpm exec vitest run && pnpm lint');
    console.log('  grep tên component đã đổi props — tsc không báo prop thừa trên JSX');
    console.log('  khoá i18n mới: thêm vào cả messages/vi.json và messages/en.json');
  } else {
    console.log('  node --test .claude/hooks/__tests__/*.test.cjs');
  }
}

function main() {
  const options = parseArgs(process.argv.slice(2));
  if (options.project === options.template) throw new Error('project and template are the same directory');
  const manifest = loadManifest(options.template, options.code, options.manifest);
  const limit = options.all ? Infinity : 40;
  console.log(`[${manifest.label}] template: ${options.template}\n[${manifest.label}] project:  ${options.project}\n`);

  if (options.command === 'diff') {
    if (options.only.length !== 1) throw new Error('diff needs exactly one --only <path>');
    const rel = options.only[0];
    try {
      execFileSync('git', ['--no-pager', 'diff', '--no-index', '--', path.join(options.template, rel), path.join(options.project, rel)], { stdio: 'inherit' });
      console.log('Giống nhau.');
    } catch {
      /* git diff --no-index exits 1 when files differ; output already printed */
    }
    return;
  }

  const result = compare(options.template, options.project, manifest);

  if (options.command === 'status') {
    console.log(`=  giống nhau: ${result.same}`);
    printList('A  thiếu ở dự án (push thêm)', result.added, limit);
    printList('B  BEHIND — dự án còn bản cũ của template (push an toàn)', result.BEHIND, limit);
    printList('H  AHEAD — dự án mới hơn template (pull về template)', result.AHEAD, limit);
    printList('D  DIVERGED — hai bên cùng sửa (xem diff, gộp tay)', result.DIVERGED, limit);
    printList('P  chỉ dự án có (cân nhắc pull nếu dùng chung)', result.projectOnly, options.all ? Infinity : 15);
    if (manifest.seed?.length) printList('S  seed chưa có ở dự án', result.seedMissing, limit);
    return;
  }

  const mode = options.write ? 'WRITE' : 'DRY-RUN';

  if (options.command === 'push') {
    const reviewed = new Set(options.only);
    for (const rel of options.only) assertInScope(manifest, rel);
    const forced = [...result.AHEAD, ...result.DIVERGED].filter((rel) => reviewed.has(rel));
    const writes = [...result.added, ...result.BEHIND, ...result.seedMissing, ...forced];
    for (const rel of writes) copy(options.template, options.project, rel, options.write);
    printList(`[${mode}] A thêm`, result.added, limit);
    printList(`[${mode}] B cập nhật (BEHIND)`, result.BEHIND, limit);
    if (result.seedMissing.length) printList(`[${mode}] S seed`, result.seedMissing, limit);
    if (forced.length) printList(`[${mode}] ghi đè theo --only (đã duyệt)`, forced, limit);
    const held = [...result.AHEAD, ...result.DIVERGED].filter((rel) => !reviewed.has(rel));
    if (held.length) {
      printList('Giữ lại — AHEAD/DIVERGED, cần duyệt (diff → pull hoặc push --only)', held, limit);
    }
    afterWriteHints(options);
    return;
  }

  if (options.only.length === 0) throw new Error('pull needs --only <path>[,<path>…] (paths reviewed from `status`)');
  const behind = new Set(result.BEHIND);
  for (const rel of options.only) {
    assertInScope(manifest, rel);
    if (!lstat(path.join(options.project, rel))) throw new Error(`missing in project: ${rel}`);
    if (behind.has(rel) && !options.force) {
      throw new Error(`${rel} ở dự án là bản CŨ của template (BEHIND) — pull sẽ lùi template. Dùng push, hoặc --force nếu chắc chắn.`);
    }
  }
  for (const rel of options.only) copy(options.project, options.template, rel, options.write);
  printList(`[${mode}] pull → template`, options.only);
  afterWriteHints(options);
}

try {
  main();
} catch (error) {
  console.error(`sync-kit: ${error.message}`);
  process.exit(1);
}
