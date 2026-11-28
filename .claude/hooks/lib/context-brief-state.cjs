'use strict';

/**
 * Freshness of the /an-context brief cache.
 * Must stay in sync with INPUTS + fingerprint() in
 * .claude/skills/an-context/scripts/context-brief.py.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const INPUTS = [
  'AGENTS.md',
  'CLAUDE.md',
  'docs/screens/README.md',
  'docs/screens/screen-business-map.md',
  'docs/design-patterns/reuse-catalog.md'
];
const CACHE_REL = path.join('.claude', 'session-state', 'context-brief.md');
const HEADER = /^<!-- an-context fingerprint=([0-9a-f]+)/;

function contextFingerprint(root) {
  const digest = crypto.createHash('sha1');
  for (const rel of INPUTS) {
    digest.update(Buffer.concat([Buffer.from(rel), Buffer.from([0])]));
    try {
      digest.update(fs.readFileSync(path.join(root, rel)));
    } catch { /* missing input hashes as empty, same as the python script */ }
    digest.update(Buffer.from([0]));
  }
  return digest.digest('hex').slice(0, 12);
}

function contextBriefState(root) {
  if (!fs.existsSync(path.join(root, 'AGENTS.md'))) return 'unsupported';
  let firstLine;
  try {
    firstLine = fs.readFileSync(path.join(root, CACHE_REL), 'utf8').split('\n', 1)[0];
  } catch {
    return 'missing';
  }
  const match = HEADER.exec(firstLine);
  return match && match[1] === contextFingerprint(root) ? 'fresh' : 'stale';
}

function contextBriefHint(root) {
  const state = contextBriefState(root);
  if (state === 'missing') return 'Context brief chưa có — chạy `/an-context [việc sắp làm]` trước khi build/sửa màn hoặc lập plan.';
  if (state === 'stale') return 'Context brief đã cũ (tài liệu đổi) — chạy `/an-context [việc sắp làm]` để làm mới trước khi build/sửa màn.';
  if (state === 'fresh') return 'Context brief sẵn sàng — `/an-context [việc sắp làm]` in brief từ cache (không đọc lại tài liệu).';
  return '';
}

module.exports = { INPUTS, contextFingerprint, contextBriefState, contextBriefHint };
