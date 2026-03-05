import { useMemo, useState } from "react"
import { Calculator } from "lucide-react"
import { TooltipProvider } from "@/components/ui/tooltip"
import { Separator } from "@/components/ui/separator"
import { TaxForm } from "@/components/TaxForm"
import { PurchasesList } from "@/components/PurchasesList"
import { TaxResults } from "@/components/TaxResults"
import { calculateTaxes } from "@/lib/tax-calculator"
import type { TaxFormData } from "@/lib/types"

const DEFAULT_FORM: TaxFormData = {
  revenue: 0,
  activityType: "services_bnc",
  fiscalYear: 2026,
  hasAcre: false,
  acreStartDate: "",
  hasVersementLiberatoire: false,
  purchases: [],
  hasTva: false,
}

export default function App() {
  const [formData, setFormData] = useState<TaxFormData>(DEFAULT_FORM)

  const result = useMemo(() => {
    if (formData.revenue <= 0) return null
    return calculateTaxes(formData)
  }, [formData])

  return (
    <TooltipProvider>
      <div className="min-h-screen bg-background">
        {/* Header */}
        <header className="border-b bg-card sticky top-0 z-10">
          <div className="container max-w-5xl mx-auto px-4 py-4 flex items-center gap-3">
            <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary text-primary-foreground">
              <Calculator className="h-5 w-5" />
            </div>
            <div>
              <h1 className="text-lg font-bold leading-none">Calculateur Auto-Entrepreneur</h1>
              <p className="text-xs text-muted-foreground mt-0.5">
                Estimez vos cotisations, impôts et charges — France 2025 / 2026
              </p>
            </div>
          </div>
        </header>

        {/* Main */}
        <main className="container max-w-5xl mx-auto px-4 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">

            {/* Colonne gauche : formulaire */}
            <div className="space-y-6">
              <TaxForm data={formData} onChange={setFormData} />
              <PurchasesList
                purchases={formData.purchases}
                hasTva={formData.hasTva}
                onChange={(purchases) => setFormData((d) => ({ ...d, purchases }))}
              />
            </div>

            {/* Colonne droite : résultats */}
            <div className="lg:sticky lg:top-24">
              {result ? (
                <TaxResults result={result} />
              ) : (
                <div className="flex flex-col items-center justify-center h-64 rounded-lg border border-dashed text-center p-8">
                  <Calculator className="h-10 w-10 text-muted-foreground mb-3" />
                  <p className="text-muted-foreground text-sm">
                    Renseignez votre chiffre d'affaires pour voir les résultats
                  </p>
                </div>
              )}
            </div>

          </div>
        </main>

        {/* Footer */}
        <footer className="border-t mt-16">
          <div className="container max-w-5xl mx-auto px-4 py-6">
            <Separator className="mb-4" />
            <p className="text-xs text-muted-foreground text-center">
              Simulation indicative basée sur les taux URSSAF et fiscaux en vigueur en 2025 et 2026.
              Pour votre situation personnelle, consultez un expert-comptable ou l'URSSAF.
              Sources : urssaf.fr · impots.gouv.fr · service-public.fr
            </p>
          </div>
        </footer>
      </div>
    </TooltipProvider>
  )
}
