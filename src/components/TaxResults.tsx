import { AlertTriangle, CheckCircle, TrendingUp, Euro, Building2, Receipt } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Progress } from "@/components/ui/progress"
import { Separator } from "@/components/ui/separator"
import { formatCurrency, formatPercent } from "@/lib/utils"
import { ACTIVITY_LABELS } from "@/lib/constants"
import type { TaxCalculationResult } from "@/lib/types"

interface TaxResultsProps {
  result: TaxCalculationResult
}

function ResultRow({
  label,
  value,
  sub,
  highlight,
  negative,
}: {
  label: string
  value: string
  sub?: string
  highlight?: boolean
  negative?: boolean
}) {
  return (
    <div className={`flex items-start justify-between py-2 ${highlight ? "font-semibold" : ""}`}>
      <div className="flex-1">
        <span className="text-sm">{label}</span>
        {sub && <p className="text-xs text-muted-foreground">{sub}</p>}
      </div>
      <span className={`text-sm font-medium ml-4 tabular-nums ${negative ? "text-destructive" : ""}`}>
        {value}
      </span>
    </div>
  )
}

function SectionCard({
  title,
  icon: Icon,
  children,
  className,
}: {
  title: string
  icon: React.ElementType
  children: React.ReactNode
  className?: string
}) {
  return (
    <Card className={className}>
      <CardHeader className="pb-3">
        <CardTitle className="text-base flex items-center gap-2">
          <Icon className="h-4 w-4 text-primary" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>{children}</CardContent>
    </Card>
  )
}

function TvaStatusBadge({ status }: { status: TaxCalculationResult["tva"]["status"] }) {
  switch (status) {
    case "franchise":
      return <Badge variant="success">En franchise de TVA</Badge>
    case "approaching_majore":
      return <Badge variant="warning">Proche du seuil majoré</Badge>
    case "exceeds_franchise":
      return <Badge variant="warning">Dépasse le seuil de franchise</Badge>
    case "exceeds_majore":
      return <Badge variant="destructive">Dépasse le seuil majoré — TVA obligatoire</Badge>
  }
}

export function TaxResults({ result }: TaxResultsProps) {
  const {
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
  } = result

  return (
    <div className="space-y-4">

      {/* Résumé global */}
      <Card className="border-primary/20 bg-primary/5">
        <CardHeader className="pb-3">
          <CardTitle className="text-base flex items-center gap-2">
            <TrendingUp className="h-4 w-4 text-primary" />
            Résumé — {ACTIVITY_LABELS[activityType]} ({fiscalYear})
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Chiffre d'affaires</p>
              <p className="text-2xl font-bold">{formatCurrency(revenue)}</p>
            </div>
            <div className="space-y-1">
              <p className="text-xs text-muted-foreground">Net après charges sociales + IR</p>
              <p className="text-2xl font-bold text-green-600">{formatCurrency(netAfterAll)}</p>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Total charges ({formatPercent(effectiveRate)} du CA)</span>
              <span>{formatCurrency(totalCharges)}</span>
            </div>
            <Progress value={effectiveRate} max={100} />
          </div>

          {/* Plafond CA */}
          <div className="space-y-1">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Plafond CA auto-entrepreneur {fiscalYear}</span>
              <span>
                {formatCurrency(revenue)} / {formatCurrency(plafondCA)}
                {" "}({Math.min(percentPlafond, 100).toFixed(0)}%)
              </span>
            </div>
            <Progress
              value={Math.min(percentPlafond, 100)}
              max={100}
              className={isAbovePlafond ? "[&>div]:bg-destructive" : percentPlafond > 80 ? "[&>div]:bg-yellow-500" : ""}
            />
            {isAbovePlafond && (
              <div className="flex items-center gap-1.5 text-xs text-destructive mt-1">
                <AlertTriangle className="h-3 w-3" />
                Vous dépassez le plafond ! Vous perdez le régime micro-entrepreneur.
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Cotisations sociales */}
      <SectionCard title="Cotisations sociales (URSSAF)" icon={Receipt}>
        <div className="divide-y">
          <ResultRow
            label="Cotisations sociales"
            value={formatCurrency(cotisations.breakdown.cotisationsSociales)}
            sub={cotisations.acreRate !== null
              ? `Taux ACRE appliqué (réduction)`
              : `Taux standard : ${formatPercent(cotisations.rate)}`}
            negative
          />
          {cotisations.breakdown.cfp > 0 && (
            <ResultRow
              label="Contribution à la formation professionnelle"
              value={formatCurrency(cotisations.breakdown.cfp)}
              negative
            />
          )}
          {cotisations.breakdown.taxesConsulaires > 0 && (
            <ResultRow
              label="Taxes consulaires (CCI/CMA)"
              value={formatCurrency(cotisations.breakdown.taxesConsulaires)}
              negative
            />
          )}
          <Separator className="my-1" />
          <ResultRow
            label="Total cotisations"
            value={formatCurrency(cotisations.amount)}
            highlight
            negative
          />
          <ResultRow
            label="Net après cotisations"
            value={formatCurrency(netAfterCotisations)}
            highlight
          />
        </div>
      </SectionCard>

      {/* Impôt sur le revenu */}
      <SectionCard title="Impôt sur le revenu" icon={Euro}>
        {incomeTax.method === "versement_liberatoire" ? (
          <div className="divide-y">
            <div className="py-2">
              <Badge variant="info" className="mb-2">Versement libératoire</Badge>
            </div>
            <ResultRow
              label={`IR au taux forfaitaire (${incomeTax.versementLiberatoireRate}%)`}
              value={formatCurrency(incomeTax.versementLiberatoireAmount ?? 0)}
              sub="Payé avec les cotisations sociales"
              negative
            />
          </div>
        ) : (
          <div className="divide-y">
            <div className="py-2">
              <Badge variant="secondary" className="mb-2">Barème progressif</Badge>
            </div>
            <ResultRow
              label={`Abattement forfaitaire (${incomeTax.abattementRate}%)`}
              value={formatCurrency(incomeTax.abattement ?? 0)}
              sub="Déduction appliquée avant calcul de l'IR"
            />
            <ResultRow
              label="Revenu imposable"
              value={formatCurrency(incomeTax.revenuImposable ?? 0)}
              sub="CA − abattement"
            />
            <ResultRow
              label="IR estimé (1 part, célibataire)"
              value={formatCurrency(incomeTax.estimatedIR ?? 0)}
              sub="Estimation indicative — votre situation réelle peut différer"
              negative
            />
            <div className="py-2 text-xs text-muted-foreground bg-muted/50 rounded p-2 mt-2">
              L'IR réel dépend de votre situation familiale, autres revenus, déductions, crédits d'impôt. Simulation pour 1 part, sans autres revenus.
            </div>
          </div>
        )}
      </SectionCard>

      {/* TVA */}
      <SectionCard title="TVA — Franchise en base" icon={CheckCircle}>
        <div className="space-y-3">
          <TvaStatusBadge status={tva.status} />

          <div className="divide-y">
            <ResultRow
              label="Seuil de franchise"
              value={formatCurrency(tva.franchiseLimit)}
              sub="Au-delà, TVA obligatoire l'année suivante"
            />
            <ResultRow
              label="Seuil majoré"
              value={formatCurrency(tva.majoratedLimit)}
              sub="Au-delà, TVA obligatoire immédiatement"
            />
            <ResultRow
              label="Utilisation du seuil"
              value={`${Math.min(tva.percentUsed, 999).toFixed(1)}%`}
            />
          </div>

          <div className="space-y-1">
            <Progress
              value={Math.min(tva.percentUsed, 100)}
              max={100}
              className={tva.status !== "franchise" ? "[&>div]:bg-yellow-500" : ""}
            />
          </div>

          {tva.recoverable > 0 && (
            <div className="rounded-lg bg-green-50 border border-green-200 p-3 text-sm">
              <p className="font-medium text-green-800">
                TVA récupérable sur achats : {formatCurrency(tva.recoverable)}
              </p>
              <p className="text-xs text-green-700 mt-1">
                {tva.isFranchise
                  ? "En franchise de TVA, vous ne pouvez pas récupérer la TVA sur vos achats."
                  : "Ce montant est déductible de votre TVA collectée."}
              </p>
            </div>
          )}

          {!tva.isFranchise && tva.tvaCollected !== undefined && (
            <ResultRow
              label="TVA collectée estimée (taux 20%)"
              value={formatCurrency(tva.tvaCollected)}
              sub="À reverser à l'administration fiscale"
              negative
            />
          )}

          <p className="text-xs text-muted-foreground">
            Mention obligatoire sur factures en franchise : « TVA non applicable — art. 293 B du CGI »
          </p>
        </div>
      </SectionCard>

      {/* CFE */}
      <SectionCard title="CFE — Cotisation Foncière des Entreprises" icon={Building2}>
        <div className="space-y-3">
          {cfe.isExemptLowRevenue ? (
            <div className="flex items-center gap-2 text-green-700 text-sm">
              <CheckCircle className="h-4 w-4" />
              Exonéré de CFE (CA ≤ 5 000 €)
            </div>
          ) : (
            <>
              <div className="divide-y">
                <ResultRow
                  label="Base minimum estimée (nationale)"
                  value={`${formatCurrency(cfe.estimatedMin)} — ${formatCurrency(cfe.estimatedMax)}`}
                  sub="Varie selon la commune et votre CA N-2"
                />
              </div>
              <div className="rounded-lg bg-muted p-3 text-xs text-muted-foreground space-y-1">
                <p>• Exonération totale l'année de création</p>
                <p>• Réduction de 50% l'année suivant la création</p>
                <p>• Échéance de paiement : 15 décembre</p>
                <p>• Le montant exact est fixé par votre commune</p>
              </div>
            </>
          )}
        </div>
      </SectionCard>

    </div>
  )
}
