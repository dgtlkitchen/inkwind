# Agents Guidelines

We are running multiple agents on the same code base so you can expect changes in the active commit not authored by you. Do not reset or otherwise touch them and stay only at your edited files scope for your session.

## Workflow

1. Research code base, documentation and node_modules for information on the given task.
2. Read the plan back often and mark done steps immediatly after completion.
3. When commands, hooks, onboarding flow, rules, or skills change, update the affected rules files, skills and README in the same pass so guidance stays synchronized with the code.
4. Bun is the development runtime for this repository, but the published package must remain fully Node compatible so npm and yarn consumers can use it without Bun.

Convert the given task turn it into an actionable plan using `update_plan` aggressively. Store the given task word-by-word verbatim inside the `update_plan` tool's `explanation` field as well as create the usual `update_plan` bullet points so that a task stays alive between compactions.

## Code Style

- Do not care for backwards compatibility at all.
- APIs can and should break, we are in active development.
- Do not create too many files in one directory. If the directory is larger than 5 .ts files you need to create a new further split sub directory
- Prefer functional design patterns, convert existing class-based structure into functional style as well and keep public method and variable names concise (maximum two words, exceptions exist).
- Keep concerns seperated in well-structured directories and files. Massive monolith files are terrible design. No file can be longer than 300 lines.
- Remove functions entirely when they are clean to remove.
- Do not keep artifacts for API confirmness or useless type aliases.
- Clean up types after function removal as well.
- Do not clutter or break project structure:
  - Types belong in each directory's local `types.ts` file.
  - Types should be implemented as Type not Interface.
- Always keep test files in sync with code changes. When updating code always check if the respective test needs updating too.

## Testing Strategy

Read [TESTING.md](./TESTING.md) before writing tests and again right before running them. When you are actively working on tests, follow that unit-only structure exactly, prefer `spyOn(...)` for already-loaded unit dependencies, and use targeted `mock.module(...)` helpers only when import timing or side-effect prevention requires it.

## Task Completion

- `bun check`, `bun lint:fix`, `bun run test:unit`, and `bun run build` have to be entirely green for the touched files in the active commit.
- Spawn one explorer agent per touched directory under `./packages/inkwind/src` and let them do a code review of their respective directory:
  1. Await all agent's code review completions.
  2. Append new task entries to `update_plan` if agents return issues.
  3. Implement fixes cleanly, run verification loop and update respective agents to check if your latest change is sufficient to fix their findings.
  4. Let them do another full check of their respective directories to make sure there is no ambiguities with your implementation.

**YOUR TASK IS ONLY DONE WHEN ALL STORED TASKS IN YOUR PLAN TOOL'S EXPLANATION FIELD HAVE BEEN FULLY IMPLEMENTED AND IMPLEMENTATION COMPLETENESS CAN BE VERIFIED BY EXPLORER AGENTS ON EACH ITERATION.**
