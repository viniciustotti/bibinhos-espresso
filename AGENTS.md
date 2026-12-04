# Bibinho's Espresso — Agent Conventions

Conventions matching `bibinhos-budget`. `CLAUDE.md` is the source of truth when details diverge.

## Stack
- **Framework**: Next.js 16 (App Router), React 19, TypeScript (strict, no `any`), Tailwind CSS
- **Storage**: `src/services/storageService.ts` (`localStorage` keys prefixed `bibinhos_espresso_*_v1`), isolated behind the `EspressoStorage` interface for future backend migration
- **PWA**: `public/manifest.json`, `public/sw.js`, icons in `public/icons/`, Screen Wake Lock in `src/hooks/useWakeLock.ts`
- **Tests**: Jest (`src/**/__tests__/*.test.ts`) + Playwright (`tests/*.spec.ts`)

## Validation gate
Always run before pushing (also enforced by `.githooks/pre-push`):
```bash
npm run validate
```

## UI rules
- Mobile-first portrait layout (`375px` viewport with zero horizontal scroll).
- Single `<main>` landmark per page with `pb-24` clearance above the fixed bottom navigation bar.
- Palette pinned to `#FAF8F5` (canvas), `#FFFFFF` (surface), `#EAE4DC` (border), `#C2783E` (crema), `#1C1917` (text), `#2E7D5B` (success), `#D97706` (adjust), `#C0392B` (error).

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
