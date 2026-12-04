# Bibinho's Espresso — Project Guide

Personal mobile-first PWA for daily espresso preparation and dial-in on **Breville Bambino (54mm)** and **Eureka Mignon Zero 55S (0–19)**.

## Architecture
- `src/types/index.ts` — domain schemas (`CoffeeBean`, `DrinkRecipe`, `ShotLog`, `EquipmentConfig`, `EspressoBackupData`).
- `src/data/seed.ts` — default equipment, initial seed bean (`Grão Exemplo`, Eureka `2.5`), and the 6 classic recipes.
- `src/domain/espresso.ts` — pure, unit-tested barista logic (grind clamping/rounding, chirp-point initial suggestions, timer zones, dial-in decision rules, brew checklist generation).
- `src/services/storageService.ts` — `EspressoStorage` interface and `localStorage` adapter with strict JSON backup validation.
- `src/hooks/useWakeLock.ts` & `src/hooks/usePwaInstall.ts` — Screen Wake Lock API and PWA install / Service Worker lifecycle.
- `src/components/` — `EspressoApp`, `PrepareTab`, `BrewTimer`, `BeansTab`, `DialInTab`, `SetupTab`, `BottomNav`.

## Commands
- `npm run validate` runs `lint`, `typecheck`, `test`, `build`, and `test:e2e`.
- `.githooks/pre-push` enforces the same gate before pushing to GitHub.
- `playwright.config.ts` starts Next.js on `127.0.0.1:3002` with `NEXT_DIST_DIR=.next-e2e`.
