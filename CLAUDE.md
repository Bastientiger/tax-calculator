# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run dev       # Start dev server (Vite HMR)
npm run build     # Type-check + production build (tsc -b && vite build)
npm run lint      # ESLint
npm run preview   # Serve production build locally
```

No test framework is configured.

## Architecture

Single-page React app (React 19 + TypeScript + Vite + Tailwind). No routing, no backend, no state management library — all state lives in `App.tsx` via `useState`.

### Data flow

```
TaxFormData (App.tsx state)
  → calculateTaxes() [lib/tax-calculator.ts]
  → TaxCalculationResult (useMemo)
  → TaxResults component
```

`App.tsx` owns `TaxFormData` and passes it down. `TaxForm` and `PurchasesList` call `onChange` to update the parent state. Results are derived via `useMemo` and passed to `TaxResults`.

### Key files

| File | Role |
|------|------|
| `src/lib/types.ts` | All TypeScript types (`TaxFormData`, `TaxCalculationResult`, etc.) |
| `src/lib/constants.ts` | All French tax rates and thresholds — the single source of truth for fiscal data |
| `src/lib/tax-calculator.ts` | Pure calculation logic: `calculateTaxes(data)` → `TaxCalculationResult` |
| `src/components/TaxForm.tsx` | General inputs (revenue, activity type, ACRE, versement libératoire) |
| `src/components/PurchasesList.tsx` | List of purchases (for recoverable TVA calculation) |
| `src/components/TaxResults.tsx` | Displays all computed results |
| `src/components/ui/` | shadcn/ui primitives (Radix UI based) — do not modify |

### Tax domain (French auto-entrepreneur / micro-entreprise)

- **4 activity types**: `vente_marchandises`, `services_bic`, `services_bnc`, `cipav` — each has distinct rates
- **Fiscal years**: 2025 and 2026 — rates differ (notably `services_bnc` cotisations +1% in 2026, higher CA plafonds in 2026)
- **ACRE**: reduces `cotisationsSociales` only (not CFP/consulaires) — 50% before July 2026, 25% from July 2026; applies until end of 3rd civil quarter after activity start
- **TVA franchise**: separate thresholds for `vente` vs `services`; recoverable TVA computed from `purchases[]`
- **Versement libératoire**: flat IR rate on CA instead of progressive barème
- **CFE**: range estimate based on CA tranches (not a precise figure)

When updating fiscal data (rates, thresholds), only edit `src/lib/constants.ts`. The calculator functions in `tax-calculator.ts` read from there.

### Path aliases

`@/` maps to `src/` (configured in `vite.config.ts` and `tsconfig.app.json`).

### UI components

Uses shadcn/ui pattern: Radix UI primitives wrapped with Tailwind variants via `class-variance-authority`. Components in `src/components/ui/` are self-contained and should not be modified; add new shadcn components there if needed.
