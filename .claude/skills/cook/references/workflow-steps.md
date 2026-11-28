# Unified Workflow Steps

All modes share core steps with mode-specific variations.

## Step 0: Intent Detection & Setup

1. Parse input with `intent-detection.md` rules
2. Log detected mode: `✓ Step 0: Mode [X] - [reason]`
3. If mode=code: detect plan path, set active plan
4. Use `TaskCreate` to create workflow step tasks (with dependencies if complex)

**Output:** `✓ Step 0: Mode [interactive|auto|fast|parallel|no-test|code] - [detection reason]`

## Step 1: Research (skip if fast/code mode)

**Interactive/Auto:**

- Spawn multiple `researcher` agents in parallel
- Use `/an-scout ext` or `scout` agent for codebase search
- Keep reports ≤150 lines

**Parallel:**

- Optional: max 2 researchers if complex

**Output:** `✓ Step 1: Research complete - [N] reports gathered`

### [Review Gate 1] Post-Research (skip if auto mode)

- Present research summary to user
- Use `AskUserQuestion` to ask: "Proceed to planning?" / "Request more research" / "Abort"
- **Auto mode:** Skip this gate

## Step 2: Planning

**Interactive/Auto/No-test:**

- Use `planner` agent with research context
- Create `plan.md` + `phase-XX-*.md` files

**Fast:**

- Use `/an-plan --fast` with scout results only
- Minimal planning, focus on action

**Parallel:**

- Use `/an-plan --parallel` for dependency graph + file ownership matrix

**Code:**

- Skip - plan already exists
- Parse existing plan for phases

**Output:** `✓ Step 2: Plan created - [N] phases`

### [Review Gate 2] Post-Plan (skip if auto mode)

- Present plan overview with phases
- Use `AskUserQuestion` to ask: "Validate the plan or approve plan to start implementation?" - "Validate" / "Approve" / "Abort" / "Other" ("Request revisions")
  - "Validate": run `/an-plan validate` slash command
  - "Approve": continue to implementation
  - "Abort": stop the workflow
  - "Other": revise the plan based on user's feedback
- **Auto mode:** Skip this gate

## Step 3: Implementation

**IMPORTANT:**

1. `TaskList` first — check for existing tasks (hydrated by planning skill in same session)
2. If tasks exist → pick them up, skip re-creation
3. If no tasks → read plan phases, `TaskCreate` for each unchecked `[ ]` item with priority order and metadata (`phase`, `planDir`, `phaseFile`)
4. Tasks can be blocked by other tasks via `addBlockedBy`

**All modes:**

- Use `TaskUpdate` to mark tasks as `in_progress` immediately.
- Execute phase tasks sequentially (Step 3.1, 3.2, etc.)
- Use `ui-ux-designer` for frontend
- Use `an:ai-multimodal` for image assets
- Run type checking after each file

**Parallel mode:**

- Utilize all tools of Claude Tasks: `TaskCreate`, `TaskUpdate`, `TaskGet` and `TaskList`
- Launch multiple `fullstack-developer` agents
- When agents pick up a task, use `TaskUpdate` to assign task to agent and mark tasks as `in_progress` immediately.
- Respect file ownership boundaries
- Wait for parallel group before next

**Output:** `✓ Step 3: Implemented [N] files - [X/Y] tasks complete`

### [Review Gate 3] Post-Implementation (skip if auto mode)

- Present implementation summary (files changed, key changes)
- Use `AskUserQuestion` to ask: "Proceed to testing?" / "Request implementation changes" / "Abort"
- **Auto mode:** Skip this gate

## Step 4: Testing (skip if no-test mode)

**All modes (except no-test):**

- Write tests where behavior changed: happy path, edge cases, errors
- Run inline, in this order: `pnpm exec tsc --noEmit` → `pnpm lint` (scoped to changed files when possible) → tests related to changed files (`pnpm test -- <paths>`); full suite only when shared code changed
- Failures: diagnose and fix inline; spawn `debugger` only after 2 failed fix attempts on the same failure
- Browser / dev-server / `tester` agent runtime checks: **ask the user first** (`CLAUDE.md` → "Kiểm runtime / trình duyệt"); otherwise list the routes/flows worth checking as `chưa kiểm runtime`
- **Forbidden:** fake mocks, commented tests, changed assertions to make tests pass

**Output:** `✓ Step 4: Tests [X/X passed] - tsc ✓ lint ✓ - runtime: chưa kiểm | đã kiểm (user OK)`

### [Review Gate 4] Post-Testing (skip if auto mode)

- Present test results summary
- Use `AskUserQuestion` to ask: "Proceed to code review?" / "Request test fixes" / "Abort"
- **Auto mode:** Skip this gate

## Step 5: Code Review

**Threshold decides who reviews** (values from `.claude/.ck.json` → `simplify-gate.threshold`: `locDelta` 400, `fileCount` 8):

- Measure the phase's change: `git diff --shortstat <phase-start>` (+ untracked files).
- **Above threshold** (> 400 changed lines OR > 8 files) **or the user asked for review** → spawn `code-reviewer`: `Task(subagent_type="code-reviewer", prompt="Review changes in <files>. Return score, critical issues, warnings.", description="Code review")`. Pass the changed-file list and the phase file; do not make it rediscover.
- **At or below threshold** → self-review inline against the phase's acceptance criteria + YAGNI/KISS/DRY, security, data scope (tenant, if the project has one) scope; no subagent.

**Interactive/Parallel/Code/No-test:**

- Interactive cycle (max 3): see `review-cycle.md`
- Requires user approval

**Auto:**

- Auto-approve if score≥9.5 AND 0 critical
- Auto-fix critical (max 3 cycles)
- Escalate to user after 3 failed cycles

**Fast:**

- Simplified review, no fix loop
- User approves or aborts

**Output:** `✓ Step 5: Review [score]/10 - [Approved|Auto-approved] - [code-reviewer (N lines / M files) | self-review (≤ threshold)]`

## Step 6: Finalize

Before finalizing, apply `an-verify` as the canonical gate for any `phase complete`, `implementation done`, or equivalent success claim. `--no-test` skips the testing step only; it does not waive minimum verification evidence.

**All modes — inline, no subagents:**

1. **Plan sync-back** (edit directly):
   - In the current phase file mark completed items `[ ] → [x]`; also backfill earlier phases finished before this one.
   - Update `plan.md` status/progress (`pending`/`in-progress`/`completed`) from actual checkbox state.
   - Note any completed work that matches no phase item.
2. **Docs:** run `/an-docs sync` (script-driven, inline). Skip when the map reports nothing to review.
3. Use `TaskUpdate` to mark Claude Tasks complete after sync-back.
4. Onboarding check (API keys, env vars) when the phase added any.
5. **Commit only when the user asks.** Report "chưa commit"; do not spawn `git-manager` on your own.

**Auto mode:** Continue to next phase automatically, start from **Step 3**.
**Others:** Before asking about the next phase, describe it in 3–5 lines (files, behavior change, decisions needed), then ask.

**Output:** `✓ Step 6: Finalized - plan sync-back done - docs [synced | nothing to sync] - chưa commit`

## Mode-Specific Flow Summary

Legend: `[R]` = Review Gate (human approval required)

```
interactive: 0 → 1 → [R] → 2 → [R] → 3 → [R] → 4 → [R] → 5(user) → 6
auto:        0 → 1 → 2 → 3 → 4 → 5(auto) → 6 → next phase (NO stops)
fast:        0 → skip → 2(fast) → [R] → 3 → [R] → 4 → [R] → 5(simple) → 6
parallel:    0 → 1? → [R] → 2(parallel) → [R] → 3(multi-agent) → [R] → 4 → [R] → 5(user) → 6
no-test:     0 → 1 → [R] → 2 → [R] → 3 → [R] → skip → 5(user) → 6
code:        0 → skip → skip → 3 → [R] → 4 → [R] → 5(user) → 6
```

**Key difference:** `auto` mode is the ONLY mode that skips all review gates.

## Critical Rules

- Never skip steps without mode justification
- **Inline by default.** Subagents only where they add capability:
  - Step 4: `debugger` after 2 failed fix attempts; `tester` / browser only with user approval
  - Step 5: `code-reviewer` above threshold (> 400 lines or > 8 files) or on user request
  - Step 6: none; commit via `git-manager` only when the user asks
- Use `TaskCreate` to create Claude Tasks for each unchecked item with priority order and dependencies.
- Use `TaskUpdate` to mark Claude Tasks `in_progress` when picking up a task.
- Use `TaskUpdate` to mark Claude Tasks `complete` immediately after finalizing the task.
- All step outputs follow format: `✓ Step [N]: [status] - [metrics]`
- A workflow with 0 subagent calls is normal for phases at or below the review threshold.
