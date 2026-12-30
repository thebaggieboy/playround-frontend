import React from "react"
import { Plus, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { InputField } from "./InputField"
import { CustomParametersPanel } from "./CustomParametersPanel"
import { motion, AnimatePresence } from "framer-motion"
import { getIndustryFormCopy } from "./IndustryConfig"

export function DepreciationForm({
  formData,
  updateFormData,
  inputMode
}: {
  formData: any
  updateFormData: (field: string, value: any) => void
  inputMode: "essential" | "standard" | "expert"
}) {
  const isExpert = inputMode === "expert"
  const isStandardOrExpert = inputMode !== "essential"
  const industry = formData?.industrySector || "Project"
  const subType = formData?.industrySubType || industry
  const industryCopy = getIndustryFormCopy(industry, subType)

  const customAssetClasses = formData.customAssetClasses || []

  const handleAddCustomAssetClass = () => {
    if (customAssetClasses.length < 15) {
      const newItems = [...customAssetClasses, {
        id: Math.random().toString(36).substr(2, 9),
        name: "", method: "Straight Line", usefulLife: 10, residualValue: 0
      }]
      updateFormData('customAssetClasses', newItems)
    }
  }

  const handleUpdateCustomAssetClass = (id: string, field: string, value: any) => {
    const newItems = customAssetClasses.map((item: any) => 
      item.id === id ? { ...item, [field]: value } : item
    )
    updateFormData('customAssetClasses', newItems)
  }

  const handleRemoveCustomAssetClass = (id: string) => {
    const newItems = customAssetClasses.filter((item: any) => item.id !== id)
    updateFormData('customAssetClasses', newItems)
  }

  return (
    <Card className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">{industryCopy.sectionNames.depreciation}</h3>
        <p className="text-sm text-muted-foreground">Set useful lives, depreciation methods and component schedules for {subType} assets; apply each asset's approved tax and accounting treatment.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField label={`${subType} Default Depreciation Method`} type="select" options={["Straight Line", "Declining Balance", "Sum of Years Digits"]} defaultValue="Straight Line" tooltip={`The accounting method applied to ${subType} assets without a separate approved asset-class policy.`} value={formData?.depreciationMethod} onChange={(val) => updateFormData('depreciationMethod', val)} />
        <InputField label={`${subType} Weighted Average Asset Life`} type="number" suffix="years" defaultValue="20" tooltip="Reference blended useful life. Set exact lives per asset class in the table below." value={formData?.overallWeightedAverageLife} onChange={(val) => updateFormData('overallWeightedAverageLife', Number(val))} />
      </div>

      {/* Explicit per-class useful life table (FE-7 UX) */}
      <div className="pt-6 border-t border-border">
        <h4 className="text-sm font-semibold text-foreground mb-1">Per-Class Asset Lives (Linked to CAPEX)</h4>
        <p className="text-xs text-muted-foreground mb-4">Each asset class keeps its own useful life and pulls its value directly from the Capital Expenditure tab on every save.</p>
        <div className="overflow-x-auto rounded-lg border border-border">
          <table className="w-full text-sm">
            <thead className="bg-muted/50 text-xs uppercase text-muted-foreground">
              <tr>
                <th className="px-4 py-2.5 text-left font-medium">Asset Class</th>
                <th className="px-4 py-2.5 text-right font-medium">CAPEX Value ($)</th>
                <th className="px-4 py-2.5 text-right font-medium">Useful Life (years)</th>
                <th className="px-4 py-2.5 text-right font-medium">Residual (%)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {[
                { label: "Buildings & Civil Works", value: Number(formData?.buildingCivilWorks ?? formData?.constructionBuildingCost ?? 0), lifeField: "lifeBuildings", defaultLife: 40, residual: "10%" },
                { label: "Plant, Equipment & Machinery", value: Number(formData?.plantMachineryEquipment ?? formData?.equipmentMachineryCost ?? 0), lifeField: "lifeEquipment", defaultLife: 15, residual: "5%" },
                { label: "Furniture, Fixtures & Equipment (FF&E)", value: Number(formData?.ffeFurnitureFixtures ?? formData?.ffeCost ?? 0), lifeField: "lifeFfe", defaultLife: 7, residual: "0%" },
                { label: "Vehicles & IT Equipment", value: Number(formData?.vehiclesItEquipment ?? 0), lifeField: "lifeVehicles", defaultLife: 5, residual: "0%" },
                { label: "Project Contingency ($ + %)", value: Number(formData?.projectContingency ?? 0) + ((Number(formData?.landValue ?? 0) + Number(formData?.buildingCivilWorks ?? 0) + Number(formData?.plantMachineryEquipment ?? 0) + Number(formData?.ffeFurnitureFixtures ?? 0) + Number(formData?.vehiclesItEquipment ?? 0)) * Number(formData?.contingencyPct ?? 0) / 100), lifeField: "lifeContingency", defaultLife: 15, residual: "0%" },
                { label: "Pre-Operating Expenses", value: Number(formData?.preOperatingExpenses ?? 0), lifeField: "lifePreOp", defaultLife: 5, residual: "0%" },
              ].map((row) => (
                <tr key={row.lifeField} className="hover:bg-muted/20">
                  <td className="px-4 py-2.5 font-medium text-foreground">{row.label}</td>
                  <td className="px-4 py-2.5 text-right tabular-nums text-muted-foreground">${row.value.toLocaleString(undefined, { maximumFractionDigits: 0 })}</td>
                  <td className="px-4 py-2 text-right w-36">
                    <input
                      type="number"
                      min={1}
                      max={100}
                      value={formData?.[row.lifeField] ?? row.defaultLife}
                      onChange={(e) => updateFormData(row.lifeField, Number(e.target.value))}
                      className="w-24 rounded-md border border-border bg-background px-2.5 py-1 text-right text-sm text-foreground focus:outline-none focus:ring-2 focus:ring-primary/30"
                    />
                  </td>
                  <td className="px-4 py-2.5 text-right text-muted-foreground">{row.residual}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {isStandardOrExpert && (
        <div className="pt-6 border-t border-border mt-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h4 className="text-sm font-semibold text-foreground flex items-center gap-2">
                <Plus className="w-4 h-4 text-primary" />
                {subType} Asset-Class Depreciation Schedules
              </h4>
              <p className="text-xs text-muted-foreground mt-1">Override the global method by defining specific asset classes and their unique schedules.</p>
            </div>
            <Button onClick={handleAddCustomAssetClass} variant="outline" size="sm" className="gap-1.5 text-xs h-8" disabled={customAssetClasses.length >= 15}>
              <Plus className="w-3.5 h-3.5" />
              Add Asset Class
            </Button>
          </div>

          <div className="space-y-4">
            <AnimatePresence>
              {customAssetClasses.map((item: any) => (
                <motion.div 
                  key={item.id}
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  className="p-4 bg-secondary/30 border border-border rounded-lg relative group"
                >
                  <Button variant="ghost" size="sm" onClick={() => handleRemoveCustomAssetClass(item.id)} className="absolute right-2 top-2 h-6 w-6 p-0 text-muted-foreground hover:text-red-500 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity z-10">
                    <X className="w-3.5 h-3.5" />
                  </Button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mt-2">
                    <InputField label="Asset Class Name" value={item.name} onChange={(val) => handleUpdateCustomAssetClass(item.id, 'name', val)} size="sm" placeholder="e.g. Heavy Machinery" />
                    <InputField label="Depreciation Method" type="select" options={["Straight Line", "Declining Balance", "Sum of Years Digits"]} value={item.method} onChange={(val) => handleUpdateCustomAssetClass(item.id, 'method', val)} size="sm" />
                    <InputField label="Useful Life" type="number" suffix="years" value={item.usefulLife} onChange={(val) => handleUpdateCustomAssetClass(item.id, 'usefulLife', Number(val))} size="sm" />
                    <InputField label="Residual Value" type="number" suffix="%" value={item.residualValue} onChange={(val) => handleUpdateCustomAssetClass(item.id, 'residualValue', Number(val))} size="sm" />
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {customAssetClasses.length === 0 && (
              <div className="text-center py-6 bg-secondary/10 border border-dashed rounded-lg text-sm text-muted-foreground">
                No specific asset classes defined. The global method will be applied.
              </div>
            )}
          </div>
        </div>
      )}

      {isExpert && (
        <CustomParametersPanel 
          title="Custom Depreciation Parameters"
          parameters={formData.customParametersDepreciation || []}
          onAdd={() => {
            const newParams = [...(formData.customParametersDepreciation || []), {
              id: Math.random().toString(36).substr(2, 9),
              name: "", value: 0, unit: "", notes: ""
            }];
            updateFormData('customParametersDepreciation', newParams);
          }}
          onUpdate={(id, field, value) => {
            const newParams = (formData.customParametersDepreciation || []).map((p: any) => p.id === id ? { ...p, [field]: value } : p);
            updateFormData('customParametersDepreciation', newParams);
          }}
          onRemove={(id) => {
            const newParams = (formData.customParametersDepreciation || []).filter((p: any) => p.id !== id);
            updateFormData('customParametersDepreciation', newParams);
          }}
        />
      )}
    </Card>
  )
}
