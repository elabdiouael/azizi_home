<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

<!-- >>> AI_CONTEXT_MAP_RULE >>> -->
# azizihome-claude-clever-davinci-yzfsup — Navigation & Context Rule

A lightweight, auto-updated map of this repository is maintained at `.context/PROJECT_MAP.md` (stack overview, API endpoints, frontend routes, data models, directory tree, and function signatures).

## Mandatory Workflow
1. **Read the map first:** Before running broad searches (`grep`, `find_by_name`, or listing directories) to locate files, endpoints, or symbols, read `.context/PROJECT_MAP.md`.
2. **Surgical file reads:** Use the map to identify the exact target files, then open ONLY those files. Do not read unrelated files.
3. **Trust disk over map:** `.context/PROJECT_MAP.md` refreshes automatically before commits (and in CI if enabled). If a file was modified during the current session, always trust the actual file on disk.
4. **Stay lean:** Do not regenerate full codebase dumps or commit secrets/credentials. Only update `.context/PROJECT_MAP.md` manually if major files/endpoints were added and no hook/CI ran.
<!-- <<< AI_CONTEXT_MAP_RULE <<< -->
