import type { ActivityType, FiscalYear } from "./types"

// ─── Cotisations Sociales ────────────────────────────────────────────────────

export const COTISATIONS_RATES: Record<
  FiscalYear,
  Record<ActivityType, { cotisationsSociales: number; cfp: number; consulaires: number }>
> = {
  2025: {
    vente_marchandises: { cotisationsSociales: 12.30, cfp: 0.10, consulaires: 0.015 },
    services_bic:       { cotisationsSociales: 21.20, cfp: 0.30, consulaires: 0.48 },
    services_bnc:       { cotisationsSociales: 24.60, cfp: 0.30, consulaires: 0.044 },
    cipav:              { cotisationsSociales: 23.20, cfp: 0.20, consulaires: 0 },
  },
  2026: {
    vente_marchandises: { cotisationsSociales: 12.30, cfp: 0.10, consulaires: 0.015 },
    services_bic:       { cotisationsSociales: 21.20, cfp: 0.30, consulaires: 0.48 },
    services_bnc:       { cotisationsSociales: 25.60, cfp: 0.30, consulaires: 0.044 }, // +1% en 2026
    cipav:              { cotisationsSociales: 23.20, cfp: 0.20, consulaires: 0 },
  },
}

export function getTotalCotisationsRate(
  year: FiscalYear,
  activity: ActivityType
): number {
  const r = COTISATIONS_RATES[year][activity]
  return r.cotisationsSociales + r.cfp + r.consulaires
}

// ─── ACRE ────────────────────────────────────────────────────────────────────
// Avant le 1er juillet 2026 : réduction de 50% sur les cotisations sociales
// À partir du 1er juillet 2026 : réduction de 25%
export const ACRE_REDUCTION_BEFORE_JULY_2026 = 0.50 // 50% de réduction
export const ACRE_REDUCTION_FROM_JULY_2026 = 0.25   // 25% de réduction

// ─── Versement Libératoire ───────────────────────────────────────────────────

export const VERSEMENT_LIBERATOIRE_RATES: Record<ActivityType, number> = {
  vente_marchandises: 1.0,
  services_bic:       1.7,
  services_bnc:       2.2,
  cipav:              2.2,
}

// ─── Abattement forfaitaire (régime micro) ───────────────────────────────────

export const ABATTEMENT_RATES: Record<ActivityType, number> = {
  vente_marchandises: 71,
  services_bic:       50,
  services_bnc:       34,
  cipav:              34,
}

// ─── Barème progressif IR 2025 ────────────────────────────────────────────────
// (tranches sur revenu net imposable pour 1 part)

export const IR_TRANCHES_2025 = [
  { max: 11_497,    rate: 0 },
  { max: 29_315,    rate: 0.11 },
  { max: 83_823,    rate: 0.30 },
  { max: 180_294,   rate: 0.41 },
  { max: Infinity,  rate: 0.45 },
]

export function calculateIRBareme(revenuImposable: number): number {
  let tax = 0
  let previousMax = 0
  for (const tranche of IR_TRANCHES_2025) {
    if (revenuImposable <= previousMax) break
    const taxable = Math.min(revenuImposable, tranche.max) - previousMax
    tax += taxable * tranche.rate
    previousMax = tranche.max
  }
  return tax
}

// ─── Plafonds CA ─────────────────────────────────────────────────────────────

export const PLAFONDS_CA: Record<FiscalYear, Record<ActivityType, number>> = {
  2025: {
    vente_marchandises: 188_700,
    services_bic:       77_700,
    services_bnc:       77_700,
    cipav:              77_700,
  },
  2026: {
    vente_marchandises: 203_100,
    services_bic:       83_600,
    services_bnc:       83_600,
    cipav:              83_600,
  },
}

// ─── TVA Franchise en Base ───────────────────────────────────────────────────

export const TVA_SEUILS: Record<FiscalYear, Record<"vente" | "services", { franchise: number; majore: number }>> = {
  2025: {
    vente:    { franchise: 85_000, majore: 93_500 },
    services: { franchise: 37_500, majore: 41_250 },
  },
  2026: {
    vente:    { franchise: 85_000, majore: 93_500 },
    services: { franchise: 37_500, majore: 41_250 },
  },
}

export function getTvaCategory(activity: ActivityType): "vente" | "services" {
  return activity === "vente_marchandises" ? "vente" : "services"
}

// ─── CFE (base minimum nationale en €) ──────────────────────────────────────

export const CFE_TRANCHES = [
  { maxCA: 10_000,    min: 250,  max: 597 },
  { maxCA: 32_600,    min: 250,  max: 1_194 },
  { maxCA: 100_000,   min: 250,  max: 2_509 },
  { maxCA: 250_000,   min: 250,  max: 4_183 },
  { maxCA: 500_000,   min: 250,  max: 5_974 },
  { maxCA: Infinity,  min: 250,  max: 7_769 },
]

export function getCfeTranche(ca: number): { min: number; max: number } {
  return CFE_TRANCHES.find((t) => ca <= t.maxCA) ?? CFE_TRANCHES[CFE_TRANCHES.length - 1]
}

// ─── TVA Rates disponibles ───────────────────────────────────────────────────

export const TVA_RATES = [20, 10, 5.5, 2.1] as const

// ─── Labels ──────────────────────────────────────────────────────────────────

export const ACTIVITY_LABELS: Record<ActivityType, string> = {
  vente_marchandises: "Vente de marchandises (BIC)",
  services_bic:       "Prestations de services commerciales/artisanales (BIC)",
  services_bnc:       "Prestations de services libérales (BNC – régime général)",
  cipav:              "Professions libérales réglementées (CIPAV)",
}

export const ACTIVITY_DESCRIPTIONS: Record<ActivityType, string> = {
  vente_marchandises: "Commerce, e-commerce, artisans revendeurs, hébergement",
  services_bic:       "Artisans prestataires, agents commerciaux, intermédiaires",
  services_bnc:       "Consultants, formateurs, développeurs, graphistes, auto-écoles…",
  cipav:              "Architectes, ingénieurs, experts-comptables, ostéopathes, psychologues…",
}
