import { Info } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip"
import { ACTIVITY_LABELS, ACTIVITY_DESCRIPTIONS } from "@/lib/constants"
import type { ActivityType, FiscalYear, TaxFormData } from "@/lib/types"

interface TaxFormProps {
  data: TaxFormData
  onChange: (data: TaxFormData) => void
}

function InfoTooltip({ text }: { text: string }) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Info className="h-4 w-4 text-muted-foreground cursor-help inline ml-1" />
      </TooltipTrigger>
      <TooltipContent className="max-w-xs text-xs">{text}</TooltipContent>
    </Tooltip>
  )
}

export function TaxForm({ data, onChange }: TaxFormProps) {
  const update = <K extends keyof TaxFormData>(key: K, value: TaxFormData[K]) =>
    onChange({ ...data, [key]: value })

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Informations générales</CardTitle>
        <CardDescription>Renseignez votre situation pour obtenir une estimation des charges</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">

        {/* Année fiscale */}
        <div className="space-y-2">
          <Label htmlFor="fiscal-year">Année fiscale</Label>
          <Select
            value={String(data.fiscalYear)}
            onValueChange={(v) => update("fiscalYear", Number(v) as FiscalYear)}
          >
            <SelectTrigger id="fiscal-year">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="2025">2025</SelectItem>
              <SelectItem value="2026">2026</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Type d'activité */}
        <div className="space-y-2">
          <Label htmlFor="activity-type">
            Type d'activité
            <InfoTooltip text="Le type d'activité détermine vos taux de cotisations sociales, votre abattement fiscal et votre plafond de chiffre d'affaires." />
          </Label>
          <Select
            value={data.activityType}
            onValueChange={(v) => update("activityType", v as ActivityType)}
          >
            <SelectTrigger id="activity-type">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {(Object.entries(ACTIVITY_LABELS) as [ActivityType, string][]).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  <div>
                    <div className="font-medium">{label}</div>
                    <div className="text-xs text-muted-foreground">{ACTIVITY_DESCRIPTIONS[key]}</div>
                  </div>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Chiffre d'affaires */}
        <div className="space-y-2">
          <Label htmlFor="revenue">
            Chiffre d'affaires annuel (€ HT)
            <InfoTooltip text="Votre CA total hors taxes sur l'année. Les cotisations sont calculées sur ce montant brut." />
          </Label>
          <div className="relative">
            <Input
              id="revenue"
              type="number"
              min={0}
              max={500000}
              step={100}
              value={data.revenue || ""}
              placeholder="Ex : 40 000"
              onChange={(e) => update("revenue", parseFloat(e.target.value) || 0)}
              className="pr-8"
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">€</span>
          </div>
        </div>

        {/* Versement libératoire */}
        <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
          <div className="space-y-1">
            <Label htmlFor="versement-liberatoire" className="text-sm font-medium cursor-pointer">
              Versement libératoire de l'IR
              <InfoTooltip text="Option permettant de payer l'impôt sur le revenu en même temps que les cotisations sociales, à un taux forfaitaire. Réservé aux foyers dont le RFR N-2 ne dépasse pas 28 797 € par part." />
            </Label>
            <p className="text-xs text-muted-foreground">
              Paiement forfaitaire de l'IR avec les cotisations sociales
            </p>
          </div>
          <Switch
            id="versement-liberatoire"
            checked={data.hasVersementLiberatoire}
            onCheckedChange={(v) => update("hasVersementLiberatoire", v)}
          />
        </div>

        {/* ACRE */}
        <div className="flex items-start justify-between gap-4 rounded-lg border p-4">
          <div className="space-y-1">
            <Label htmlFor="acre" className="text-sm font-medium cursor-pointer">
              Bénéficiaire de l'ACRE
              <InfoTooltip text="L'Aide à la Création ou Reprise d'Entreprise réduit vos cotisations sociales de 50% jusqu'au 30 juin 2026, puis de 25% à partir du 1er juillet 2026. Applicable jusqu'à la fin du 3e trimestre civil suivant le début d'activité." />
            </Label>
            <p className="text-xs text-muted-foreground">
              Exonération partielle de cotisations pour les nouveaux entrepreneurs
            </p>
          </div>
          <Switch
            id="acre"
            checked={data.hasAcre}
            onCheckedChange={(v) => update("hasAcre", v)}
          />
        </div>

        {data.hasAcre && (
          <div className="space-y-2">
            <Label htmlFor="acre-start-date">Date de début d'activité</Label>
            <Input
              id="acre-start-date"
              type="date"
              value={data.acreStartDate}
              onChange={(e) => update("acreStartDate", e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              L'ACRE s'applique jusqu'à la fin du 3e trimestre civil suivant cette date
            </p>
          </div>
        )}

      </CardContent>
    </Card>
  )
}
