# Changelog

## Unreleased

### Added
- Initial **Bibinho's Espresso** PWA scaffold following `bibinhos-budget` conventions (Next.js 16, React 19, TypeScript, Tailwind CSS, Jest, Playwright, `.githooks/pre-push`, CI workflow, Vercel config).
- Full 4-tab mobile-first UI: **Preparar** (active bean + giant Eureka dial, 6 classic recipes, guided brew checklist, zone-colored circular timer, Screen Wake Lock), **Meus Grãos** (CRUD, chirp-point initial grind suggestions, fine steppers), **Ajustar** (dial-in assistant with direct bean update + shot log history), and **Setup & Calibração** (equipment config, PWA install guidance, validated JSON backup/restore).
- Official app icons generated from Vini's badge logo (`192x192`, `512x512`, `apple-icon`, `favicon-32`) and offline-first Service Worker (`public/sw.js`).
- Unit tests (`src/domain/__tests__/espresso.test.ts`, `src/services/__tests__/storageService.test.ts`) and Playwright mobile E2E tests (`tests/espresso.spec.ts`).
