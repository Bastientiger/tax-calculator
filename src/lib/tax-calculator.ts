import type { TaxFormData, TaxCalculationResult, CotisationsResult, IncomeTaxResult, TvaResult, CfeResult, FiscalYear } from "./types"
import {
  COTISATIONS_RATES,
  getTotalCotisationsRate,
  ACRE_REDUCTION_BEFORE_JULY_2026,
  ACRE_REDUCTION_FROM_JULY_2026,
  VERSEMENT_LIBERATOIRE_RATES,
  ABATTEMENT_RATES,
  calculateIRBareme,
  PLAFONDS_CA,
  TVA_SEUILS,
  getTvaCategory,
  getCfeTranche,
} from "./constants"

function computeCotisations(data: TaxFormData): CotisationsResult {
  const { revenue, activityType, fiscalYear, hasAcre, acreStartDate } = data
  const rates = COTISATIONS_RATES[fiscalYear][activityType]
  const globalRate = getTotalCotisationsRate(fiscalYear, activityType)

  // Determine ACRE reduction rate based on date
  let acreReduction = 0
  if (hasAcre && acreStartDate) {
    const july2026 = new Date("2026-07-01")
    const start = new Date(acreStartDate)
    // ACRE applies until end of 3rd calendar quarter after start
    const acreEndMonth = (start.getMonth() + 9) % 12
    const acreEndYear = start.getFullYear() + Math.floor((start.getMonth() + 9) / 12)
    const acreEnd = new Date(acreEndYear, acreEndMonth, 0)

    if (acreEnd >= new Date()) {
      // Still in ACRE period — determine reduction based on current date vs July 2026
      const now = new Date()
      acreReduction = now < july2026
        ? ACRE_REDUCTION_BEFORE_JULY_2026
        : ACRE_REDUCTION_FROM_JULY_2026
    }
  }

  // Apply ACRE only to cotisations sociales, not CFP/consulaires
  const cotisationsRate = acreReduction > 0
    ? rates.cotisationsSociales * (1 - acreReduction)
    : rates.cotisationsSociales

  const effectiveGlobalRate = cotisationsRate + rates.cfp + rates.consulaires
  const acreRate = acreReduction > 0 ? effectiveGlobalRate : null

  const cotisationsSocialesAmount = revenue * (cotisationsRate / 100)
  const cfpAmount = revenue * (rates.cfp / 100)
  const consulairesAmount = revenue * (rates.consulaires / 100)

  return {
    base: revenue,
    rate: globalRate,
    acreRate,
    amount: cotisationsSocialesAmount + cfpAmount + consulairesAmount,
    breakdown: {
      cotisationsSociales: cotisationsSocialesAmount,
      cfp: cfpAmount,
      taxesConsulaires: consulairesAmount,
    },
  }
}

function computeIncomeTax(data: TaxFormData): IncomeTaxResult {
  const { revenue, activityType, hasVersementLiberatoire } = data

  if (hasVersementLiberatoire) {
    const rate = VERSEMENT_LIBERATOIRE_RATES[activityType]
    return {
      method: "versement_liberatoire",
      versementLiberatoireRate: rate,
      versementLiberatoireAmount: revenue * (rate / 100),
    }
  }

  const abattementRate = ABATTEMENT_RATES[activityType]
  const abattement = Math.max(305, revenue * (abattementRate / 100))
  const revenuImposable = Math.max(0, revenue - abattement)
  const estimatedIR = calculateIRBareme(revenuImposable)

  return {
    method: "bareme",
    abattementRate,
    abattement,
    revenuImposable,
    estimatedIR,
  }
}

function computeTva(data: TaxFormData): TvaResult {
  const { revenue, activityType, fiscalYear, purchases } = data
  const cat = getTvaCategory(activityType)
  const seuils = TVA_SEUILS[fiscalYear][cat]

  const percentUsed = (revenue / seuils.franchise) * 100

  let status: TvaResult["status"]
  if (revenue > seuils.majore) {
    status = "exceeds_majore"
  } else if (revenue > seuils.franchise) {
    status = "exceeds_franchise"
  } else if (revenue > seuils.franchise * 0.85) {
    status = "approaching_majore"
  } else {
    status = "franchise"
  }

  // TVA récupérable sur achats (si assujetti)
  const recoverable = purchases.reduce((sum, p) => {
    return sum + p.amountHT * (p.tvaRate / 100)
  }, 0)

  // TVA collectée (si au-dessus du seuil de franchise)
  const isFranchise = revenue <= seuils.franchise
  const tvaCollected = !isFranchise ? revenue * 0.20 : undefined

  return {
    isFranchise,
    franchiseLimit: seuils.franchise,
    majoratedLimit: seuils.majore,
    percentUsed,
    recoverable,
    status,
    tvaCollected,
  }
}

function computeCfe(revenue: number, _fiscalYear: FiscalYear): CfeResult {
  const isExemptCreation = false // user would indicate this separately
  const isExemptLowRevenue = revenue <= 5_000
  const tranche = getCfeTranche(revenue)

  return {
    isExemptCreation,
    isExemptLowRevenue,
    estimatedMin: tranche.min,
    estimatedMax: tranche.max,
  }
}

export function calculateTaxes(data: TaxFormData): TaxCalculationResult {
  const { revenue, activityType, fiscalYear } = data

  const plafondCA = PLAFONDS_CA[fiscalYear][activityType]
  const percentPlafond = (revenue / plafondCA) * 100
  const isAbovePlafond = revenue > plafondCA

  const cotisations = computeCotisations(data)
  const incomeTax = computeIncomeTax(data)
  const tva = computeTva(data)
  const cfe = computeCfe(revenue, fiscalYear)

  const incomeTaxAmount = incomeTax.method === "versement_liberatoire"
    ? (incomeTax.versementLiberatoireAmount ?? 0)
    : (incomeTax.estimatedIR ?? 0)

  const totalCharges = cotisations.amount + incomeTaxAmount
  const netAfterCotisations = revenue - cotisations.amount
  const netAfterAll = revenue - totalCharges
  const effectiveRate = revenue > 0 ? (totalCharges / revenue) * 100 : 0

  return {
    revenue,
    activityType,
    fiscalYear,
    plafondCA,
    percentPlafond,
    isAbovePlafond,
    cotisations,
    incomeTax,
    tva,
    cfe,
    netAfterCotisations,
    netAfterAll,
    totalCharges,
    effectiveRate,
  }
}
