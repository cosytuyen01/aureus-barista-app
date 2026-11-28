# Subagent Patterns

Standard patterns for spawning and using subagents in cook workflows.

## Task Tool Pattern

```
Task(subagent_type="[type]", prompt="[task description]", description="[brief]")
```

## Research Phase

```
Task(subagent_type="researcher", prompt="Research [topic]. Report ≤150 lines.", description="Research [topic]")
```

- Use multiple researchers in parallel for different topics
- Keep reports ≤150 lines with citations

## Scout Phase

```
Task(subagent_type="scout", prompt="Find files related to [feature] in codebase", description="Scout [feature]")
```

- Use `/an-scout ext` (preferred) or `/an-scout` (fallback)

## Planning Phase

```
Task(subagent_type="planner", prompt="Create implementation plan based on reports: [reports]. Save to [path]", description="Plan [feature]")
```

- Input: researcher and scout reports
- Output: `plan.md` + `phase-XX-*.md` files

## UI Implementation

```
Task(subagent_type="ui-ux-designer", prompt="Implement [feature] UI per ./docs/design-guidelines.md", description="UI [feature]")
```

- For frontend work
- Follow design guidelines

## Testing

Default: run `tsc` + `lint` + related tests inline. Spawn `tester` only when the user approved runtime/browser testing:

```
Task(subagent_type="tester", prompt="Run test suite for plan phase [phase-name]", description="Test [phase]")
```

- Must achieve 100% pass rate

## Debugging

```
Task(subagent_type="debugger", prompt="Analyze failures: [details]", description="Debug [issue]")
```

- Use after 2 failed inline fix attempts on the same failure
- Provides root cause analysis

## Code Review

Only above threshold (> 400 changed lines or > 8 files) or on user request; pass the changed-file list.

```
Task(subagent_type="code-reviewer", prompt="Review changes for [phase]. Check security, performance, YAGNI/KISS/DRY. Return score (X/10), critical, warnings, suggestions.", description="Review [phase]")
```

## Project Management / Documentation

Inline in cook finalize: tick phase checkboxes + `plan.md` progress directly, then `/an-docs sync`. No `project-manager` / `docs-manager` spawn.

## Git Operations (only when the user asks to commit)

```
Task(subagent_type="git-manager", prompt="Stage and commit changes with conventional commit message", description="Commit changes")
```

## Parallel Execution

```
Task(subagent_type="fullstack-developer", prompt="Implement [phase-file] with file ownership: [files]", description="Implement phase [N]")
```

- Launch multiple for parallel phases
- Include file ownership boundaries
