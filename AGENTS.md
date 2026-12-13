# Agent instructions (this repo)

Read and follow these project context files **before** implementing changes:

| File | Purpose |
|------|---------|
| [src/context/learnings.md](src/context/learnings.md) | Scope discipline; easing for entrances; blending flat video/image into noisy backgrounds (`mix-blend-mode`, grain stack — see Hero.jsx) |

## Cursor

Session rules live in [`.cursor/rules/`](.cursor/rules/). `project-learnings.mdc` is set to **always apply** so the learnings above are included in every Agent chat in this workspace.

## Adding more context

Put durable notes under `src/context/` and either:

1. Add an `alwaysApply: true` rule in `.cursor/rules/`, or
2. List the file in this `AGENTS.md` table and add a focused `.mdc` rule that references it.