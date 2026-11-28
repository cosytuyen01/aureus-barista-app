#!/usr/bin/env node
/**
 * Docs Sync Reminder - UserPromptSubmit hook
 *
 * When uncommitted src/ changes exist but nothing under docs/ changed, injects one
 * line asking to run `/an-docs sync` before commit. Repeats only when the set of
 * changed src files differs from the last reminder in this session. Never blocks.
 *
 * Disable: .claude/.ck.json { "hooks": { "docs-sync-reminder": false } }
 */

try {
  const fs = require('fs');
  const os = require('os');
  const path = require('path');
  const crypto = require('crypto');
  const { execFileSync } = require('child_process');
  const { isHookEnabled } = require('./lib/ck-config-utils.cjs');

  if (!isHookEnabled('docs-sync-reminder')) process.exit(0);

  const IGNORED = /(\.test\.|\.spec\.|\.stories\.|\/__tests__\/|^src\/paraglide\/|routeTree\.gen\.ts$|\.md$)/;

  function changedPaths(cwd) {
    const output = execFileSync('git', ['status', '--porcelain', '-uall'], {
      cwd,
      encoding: 'utf8',
      timeout: 1500,
      stdio: ['ignore', 'pipe', 'ignore']
    });
    return output
      .split('\n')
      .filter(Boolean)
      .map((line) => line.slice(3).split(' -> ').pop().replace(/^"|"$/g, ''));
  }

  function main() {
    const stdin = fs.readFileSync(0, 'utf-8').trim();
    const payload = stdin ? JSON.parse(stdin) : {};
    const cwd = payload.cwd || process.cwd();

    const paths = changedPaths(cwd);
    const srcChanged = paths.filter((p) => p.startsWith('src/') && !IGNORED.test(p)).sort();
    const docsChanged = paths.some((p) => p.startsWith('docs/'));
    if (srcChanged.length === 0 || docsChanged) process.exit(0);

    const sessionId = payload.session_id || process.env.CK_SESSION_ID || 'default';
    const stateFile = path.join(os.tmpdir(), `ck-docs-sync-${sessionId}.json`);
    const fingerprint = crypto.createHash('sha1').update(srcChanged.join('\n')).digest('hex');
    try {
      if (JSON.parse(fs.readFileSync(stateFile, 'utf8')).fingerprint === fingerprint) process.exit(0);
    } catch { /* no previous reminder */ }
    fs.writeFileSync(stateFile, JSON.stringify({ fingerprint, at: Date.now() }));

    const sample = srcChanged.slice(0, 3).join(', ') + (srcChanged.length > 3 ? ', …' : '');
    console.log(
      `## Docs sync\n${srcChanged.length} file src/ chưa commit (${sample}) nhưng docs/ chưa đổi. ` +
      'Khi xong việc build/sửa, chạy `/an-docs sync` trước commit (bỏ qua nếu thay đổi không ảnh hưởng màn/catalog/API).'
    );
    process.exit(0);
  }

  main();
} catch (error) {
  if (process.env.CK_DEBUG) process.stderr.write(`[docs-sync-reminder] ${error.message}\n`);
  process.exit(0);
}
