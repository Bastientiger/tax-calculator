import { Plus, Trash2 } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { TVA_RATES } from "@/lib/constants"
import { formatCurrency } from "@/lib/utils"
import type { Purchase } from "@/lib/types"

interface PurchasesListProps {
  purchases: Purchase[]
  hasTva: boolean
  onChange: (purchases: Purchase[]) => void
}

function generateId(): string {
  return Math.random().toString(36).slice(2, 9)
}

export function PurchasesList({ purchases, hasTva, onChange }: PurchasesListProps) {
  const addPurchase = () => {
    onChange([
      ...purchases,
      { id: generateId(), description: "", amountHT: 0, tvaRate: 20 },
    ])
  }

  const removePurchase = (id: string) => {
    onChange(purchases.filter((p) => p.id !== id))
  }

  const updatePurchase = <K extends keyof Purchase>(id: string, key: K, value: Purchase[K]) => {
    onChange(purchases.map((p) => (p.id === id ? { ...p, [key]: value } : p)))
  }

  const totalHT = purchases.reduce((s, p) => s + p.amountHT, 0)
  const totalTVA = purchases.reduce((s, p) => s + p.amountHT * (p.tvaRate / 100), 0)
  const totalTTC = totalHT + totalTVA

  return (
    <Card>
      <CardHeader>
        <CardTitle className="text-xl">Achats professionnels</CardTitle>
        <CardDescription>
          {hasTva
            ? "Renseignez vos achats pour calculer la TVA récupérable"
            : "En franchise de TVA, vous ne récupérez pas la TVA. Ces montants restent informatifs."}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">

        {purchases.length === 0 ? (
          <p className="text-sm text-muted-foreground text-center py-4">
            Aucun achat renseigné. Cliquez sur « Ajouter » pour commencer.
          </p>
        ) : (
          <div className="space-y-3">
            {/* Header */}
            <div className="grid grid-cols-12 gap-2 text-xs font-medium text-muted-foreground px-1">
              <span className="col-span-5">Description</span>
              <span className="col-span-3">Montant HT</span>
              <span className="col-span-2">TVA</span>
              <span className="col-span-2"></span>
            </div>

            {purchases.map((purchase) => (
              <div key={purchase.id} className="grid grid-cols-12 gap-2 items-center">
                <div className="col-span-5">
                  <Label htmlFor={`desc-${purchase.id}`} className="sr-only">Description</Label>
                  <Input
                    id={`desc-${purchase.id}`}
                    value={purchase.description}
                    placeholder="Matériel, logiciel…"
                    onChange={(e) => updatePurchase(purchase.id, "description", e.target.value)}
                  />
                </div>
                <div className="col-span-3">
                  <Label htmlFor={`ht-${purchase.id}`} className="sr-only">Montant HT</Label>
                  <div className="relative">
                    <Input
                      id={`ht-${purchase.id}`}
                      type="number"
                      min={0}
                      step={0.01}
                      value={purchase.amountHT || ""}
                      placeholder="0"
                      onChange={(e) => updatePurchase(purchase.id, "amountHT", parseFloat(e.target.value) || 0)}
                      className="pr-6"
                    />
                    <span className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground text-xs">€</span>
                  </div>
                </div>
                <div className="col-span-2">
                  <Label htmlFor={`tva-${purchase.id}`} className="sr-only">Taux TVA</Label>
                  <Select
                    value={String(purchase.tvaRate)}
                    onValueChange={(v) => updatePurchase(purchase.id, "tvaRate", Number(v))}
                  >
                    <SelectTrigger id={`tva-${purchase.id}`} className="text-xs">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {TVA_RATES.map((rate) => (
                        <SelectItem key={rate} value={String(rate)}>{rate}%</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="col-span-2 flex justify-end">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="text-destructive hover:text-destructive"
                    onClick={() => removePurchase(purchase.id)}
                    aria-label="Supprimer"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Button variant="outline" size="sm" onClick={addPurchase} className="w-full">
          <Plus className="h-4 w-4 mr-2" />
          Ajouter un achat
        </Button>

        {purchases.length > 0 && (
          <div className="rounded-lg bg-muted p-3 space-y-1 text-sm">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total HT</span>
              <span className="font-medium">{formatCurrency(totalHT)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Total TVA</span>
              <span className="font-medium">{formatCurrency(totalTVA)}</span>
            </div>
            <div className="flex justify-between font-semibold border-t pt-1 mt-1">
              <span>Total TTC</span>
              <span>{formatCurrency(totalTTC)}</span>
            </div>
            {hasTva && (
              <Badge variant="success" className="mt-2">
                TVA récupérable : {formatCurrency(totalTVA)}
              </Badge>
            )}
          </div>
        )}

      </CardContent>
    </Card>
  )
}
