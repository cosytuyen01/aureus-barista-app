#!/usr/bin/env node

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { spawnSync, execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const HOOK_PATH = path.join(__dirname, '..', 'docs-sync-reminder.cjs');

function runHook(cwd, sessionId) {
  const result = spawnSync('node', [HOOK_PATH], {
    cwd,
    input: JSON.stringify({ session_id: sessionId, cwd }),
    encoding: 'utf8'
  });
  return { exitCode: result.status, stdout: result.stdout.trim() };
}

function write(repo, rel, content = 'x\n') {
  const file = path.join(repo, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

describe('docs-sync-reminder.cjs', () => {
  let repo;
  let sessionId;

  beforeEach(() => {
    repo = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-sync-'));
    sessionId = `docs-sync-test-${process.pid}-${Date.now()}`;
    execFileSync('git', ['init', '-q'], { cwd: repo });
  });

  afterEach(() => {
    fs.rmSync(repo, { recursive: true, force: true });
    fs.rmSync(path.join(os.tmpdir(), `ck-docs-sync-${sessionId}.json`), { force: true });
  });

  it('stays silent without src changes', () => {
    write(repo, 'README.md');
    const result = runHook(repo, sessionId);
    assert.strictEqual(result.exitCode, 0);
    assert.strictEqual(result.stdout, '');
  });

  it('reminds once when src changed and docs did not', () => {
    write(repo, 'src/features/a/screen.tsx');
    const first = runHook(repo, sessionId);
    assert.strictEqual(first.exitCode, 0);
    assert.match(first.stdout, /\/an-docs sync/);
    assert.match(first.stdout, /src\/features\/a\/screen\.tsx/);

    const second = runHook(repo, sessionId);
    assert.strictEqual(second.stdout, '', 'same change set should not repeat');

    write(repo, 'src/features/a/other.tsx');
    const third = runHook(repo, sessionId);
    assert.match(third.stdout, /2 file src\//, 'new change set reminds again');
  });

  it('stays silent when docs changed too', () => {
    write(repo, 'src/features/a/screen.tsx');
    write(repo, 'docs/screens/a.md');
    assert.strictEqual(runHook(repo, sessionId).stdout, '');
  });

  it('ignores tests and markdown under src', () => {
    write(repo, 'src/features/a/screen.test.tsx');
    write(repo, 'src/features/a/README.md');
    assert.strictEqual(runHook(repo, sessionId).stdout, '');
  });

  it('never blocks outside a git repo', () => {
    const plain = fs.mkdtempSync(path.join(os.tmpdir(), 'docs-sync-nogit-'));
    try {
      const result = runHook(plain, sessionId);
      assert.strictEqual(result.exitCode, 0);
      assert.strictEqual(result.stdout, '');
    } finally {
      fs.rmSync(plain, { recursive: true, force: true });
    }
  });
});
