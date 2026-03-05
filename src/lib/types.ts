export type ActivityType =
  | "vente_marchandises"
  | "services_bic"
  | "services_bnc"
  | "cipav"

export type FiscalYear = 2025 | 2026

export interface Purchase {
  id: string
  description: string
  amountHT: number
  tvaRate: number // 20, 10, 5.5, 2.1
}

export interface TaxFormData {
  revenue: number
  activityType: ActivityType
  fiscalYear: FiscalYear
  hasAcre: boolean
  acreStartDate: string // ISO date
  hasVersementLiberatoire: boolean
  purchases: Purchase[]
  hasTva: boolean
}

export interface CotisationsResult {
  base: number // CA
  rate: number // taux global
  acreRate: number | null
  amount: number
  breakdown: {
    cotisationsSociales: number
    cfp: number // contribution à la formation professionnelle
    taxesConsulaires: number
  }
}

export interface IncomeTaxResult {
  method: "versement_liberatoire" | "bareme"
  versementLiberatoireRate?: number
  versementLiberatoireAmount?: number
  abattement?: number
  abattementRate?: number
  revenuImposable?: number
  estimatedIR?: number
}

export interface TvaResult {
  isFranchise: boolean
  franchiseLimit: number
  majoratedLimit: number
  percentUsed: number
  recoverable: number
  status: "franchise" | "approaching_majore" | "exceeds_franchise" | "exceeds_majore"
  tvaCollected?: number
}

export interface CfeResult {
  isExemptCreation: boolean
  isExemptLowRevenue: boolean
  estimatedMin: number
  estimatedMax: number
}

export interface TaxCalculationResult {
  revenue: number
  activityType: ActivityType
  fiscalYear: FiscalYear
  plafondCA: number
  percentPlafond: number
  isAbovePlafond: boolean
  cotisations: CotisationsResult
  incomeTax: IncomeTaxResult
  tva: TvaResult
  cfe: CfeResult
  netAfterCotisations: number
  netAfterAll: number
  totalCharges: number
  effectiveRate: number
}
