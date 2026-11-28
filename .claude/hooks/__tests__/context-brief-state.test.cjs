#!/usr/bin/env node

const { describe, it, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert');
const { spawnSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { INPUTS, contextFingerprint, contextBriefState } = require('../lib/context-brief-state.cjs');

const SCRIPT = path.join(__dirname, '..', '..', 'skills', 'an-context', 'scripts', 'context-brief.py');
const CACHE_REL = path.join('.claude', 'session-state', 'context-brief.md');

function write(root, rel, content) {
  const file = path.join(root, rel);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, content);
}

describe('context-brief-state.cjs', () => {
  let root;

  beforeEach(() => {
    root = fs.mkdtempSync(path.join(os.tmpdir(), 'ctx-brief-'));
    for (const rel of INPUTS) write(root, rel, `# ${rel}\n`);
  });

  afterEach(() => fs.rmSync(root, { recursive: true, force: true }));

  it('reports unsupported for repos without AGENTS.md', () => {
    fs.rmSync(path.join(root, 'AGENTS.md'));
    assert.strictEqual(contextBriefState(root), 'unsupported');
  });

  it('reports missing, fresh, then stale after a doc change', () => {
    assert.strictEqual(contextBriefState(root), 'missing');

    write(root, CACHE_REL, `<!-- an-context fingerprint=${contextFingerprint(root)} head=x saved=y -->\nbrief\n`);
    assert.strictEqual(contextBriefState(root), 'fresh');

    write(root, 'docs/screens/README.md', '# changed\n');
    assert.strictEqual(contextBriefState(root), 'stale');
  });

  it('matches the python fingerprint', () => {
    const result = spawnSync('python3', [
      '-c',
      [
        'import importlib.util, pathlib, sys',
        `spec = importlib.util.spec_from_file_location("cb", ${JSON.stringify(SCRIPT)})`,
        'mod = importlib.util.module_from_spec(spec); spec.loader.exec_module(mod)',
        `mod.ROOT = pathlib.Path(${JSON.stringify(root)})`,
        'print(mod.fingerprint())'
      ].join('\n')
    ], { encoding: 'utf8' });
    assert.strictEqual(result.status, 0, result.stderr);
    assert.strictEqual(result.stdout.trim(), contextFingerprint(root));
  });
});
