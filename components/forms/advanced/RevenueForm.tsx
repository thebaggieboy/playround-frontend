import React, { useState } from "react"
import { DollarSign, Plus, X } from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { InputField } from "./InputField"
import { CustomParametersPanel } from "./CustomParametersPanel"
import { motion } from "framer-motion"
import {
  getIndustryFormCopy,
  getIndustryRevenueModelTypes,
  getIndustryRevenueUnits,
} from "./IndustryConfig"

export function RevenueForm({
  formData,
  updateFormData,
  updateRevenueProduct,
  addRevenueProduct,
  removeRevenueProduct,
  projectType,
  industrySector,
  industrySubType,
  inputMode
}: {
  formData: any
  updateFormData: (field: string, value: any) => void
  updateRevenueProduct: (index: number, field: string, value: any) => void
  addRevenueProduct: () => void
  removeRevenueProduct: (index: number) => void
  projectType: string
  industrySector: string
  industrySubType: string
  inputMode: "essential" | "standard" | "expert"
}) {
  const [numProducts, setNumProducts] = useState<number>(formData.revenueProducts?.length || 1)
  const isExpert = inputMode === "expert"
  const isStandardOrExpert = inputMode !== "essential"
  const industryCopy = getIndustryFormCopy(industrySector, industrySubType)

  const handleAddProduct = () => {
    if (numProducts < 20) {
      setNumProducts(n => n + 1)
      addRevenueProduct()
    }
  }

  const handleRemoveProduct = (idx: number) => {
    if (numProducts > 1) {
      setNumProducts(n => n - 1)
      removeRevenueProduct(idx)
    }
  }
  
  const getUnitOptions = () => {
    return getIndustryRevenueUnits(industrySector, industrySubType)
  }

  return (
    <Card className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">{industryCopy.sectionNames.revenue}</h3>
        <p className="text-sm text-muted-foreground">Configure {industrySubType || industrySector} revenue drivers, volumes, units, price mechanisms and contract terms.</p>
      </div>

      <div className="flex items-center justify-between p-4 bg-blue-50/50 rounded-lg border border-blue-200/50">
        <div className="flex items-center gap-2">
          <DollarSign className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium">Number of {industryCopy.revenueStreamLabel}s</span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={() => handleRemoveProduct(numProducts - 1)}
            disabled={numProducts <= 1}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
          <span className="text-lg font-bold w-8 text-center">{numProducts}</span>
          <Button
            size="sm"
            variant="outline"
            onClick={handleAddProduct}
            disabled={numProducts >= 20}
            className="h-8 w-8 p-0"
          >
            <Plus className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {formData.revenueProducts?.map((product: any, idx: number) => {
        const revModelType = product.revenueModelType || "Volume × Price"
        const model = revModelType.toLowerCase()
        const isVolumePriceModel = /volume|harvest|commodity|throughput|product sales|livestock|by-product|merchant|purchase agreement/.test(model)
        const isTariffModel = /tariff|capacity payment|availability payment|ancillary|arbitrage/.test(model)
        const isSubscriptionModel = /subscription|arpu|usage-based/.test(model)
        const isRentalModel = /rental|lease|unit sales/.test(model)
        const isContractModel = /contract|offtake|concession|fixed supply|property services|agreement/.test(model)
        const isGenericVolumeModel = !isVolumePriceModel && !isTariffModel && !isSubscriptionModel && !isRentalModel && !isContractModel
        return (
          <div key={idx} className="pt-6 border-t border-border">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-sm font-semibold text-foreground">
                `${industryCopy.revenueStreamLabel} ${idx + 1}`
              </h4>
              {idx > 0 && (
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleRemoveProduct(idx)}
                  className="text-red-600 hover:text-red-700 h-8 px-2"
                >
                  <X className="w-4 h-4 mr-1" /> Remove
                </Button>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField
                label={industryCopy.revenueNameLabel}
                type="text"
                tooltip="The specific name or category of the revenue-generating asset or product."
                value={product.productName}
                onChange={(value) => updateRevenueProduct(idx, 'productName', value)}
                placeholder={
                  projectType === "real_estate" ? "e.g., 4-Bedroom Apartment" :
                    projectType === "manufacturing" ? "e.g., Gasoline, Diesel, Urea" :
                      projectType === "energy" ? "e.g., Energy Sales, Capacity Payments" :
                        "e.g., Product A"
                }
              />
              
              <InputField
                label="Revenue Model Type"
                type="select"
                options={["Volume × Price", "Unit Sales"]}
                tooltip="Only revenue models supported by the calculation engine are shown. Additional sector-specific adapters are scheduled in P3."
                value={["Volume × Price", "Unit Sales"].includes(revModelType) ? revModelType : "Volume × Price"}
                onChange={(value) => updateRevenueProduct(idx, 'revenueModelType', value)}
              />

              <InputField
                label="Seasonality Pattern"
                type="select"
                options={["None", "Quarterly Peaks", "Summer Peak", "Winter Peak", "Custom"]}
                tooltip="Per-product seasonality adjustment applied to this revenue stream."
                value={product.seasonalityPattern || formData?.seasonalityPattern || "None"}
                onChange={(value) => updateRevenueProduct(idx, 'seasonalityPattern', value)}
              />

              <InputField
                label={industrySector === "Energy & Power" ? "Generation / Discharge / Product Unit" : industrySector === "Mining and Natural Resources" ? "Ore / Saleable Product Unit" : industrySector === "Healthcare" ? "Clinical Service Unit" : industrySector === "Real Estate" ? "Property / Area Unit" : "Sales / Service Unit"}
                type="select"
                tooltip={`The controlled ${industrySubType || industrySector} unit used to quantify revenue volume or service delivery.`}
                value={product.unitOfMeasure}
                onChange={(value) => updateRevenueProduct(idx, 'unitOfMeasure', value)}
                options={getUnitOptions()}
              />
              
              {isExpert && (
                <InputField
                  label="Currency"
                  type="select"
                  options={["USD ($)", "NGN (₦)", "EUR (€)"]}
                  value={product.currency || formData.reportingCurrency || "USD ($)"}
                  onChange={(value) => updateRevenueProduct(idx, 'currency', value)}
                />
              )}

              {(isVolumePriceModel || isGenericVolumeModel) && (
                <>
                  <InputField label={industrySector === "Energy & Power" ? "Year 1 Net Energy / Product Sold" : industrySector === "Mining and Natural Resources" ? "Year 1 Saleable Mineral / Product Volume" : industrySector === "Healthcare" ? "Year 1 Patient / Procedure Volume" : industrySector === "Real Estate" ? "Year 1 Units / Area Leased or Sold" : "Year 1 Sales / Service Volume"} type="number" onChange={(value) => updateRevenueProduct(idx, 'year1SalesVolume', Number(value))} value={product.year1SalesVolume ?? ""} />
                  <InputField label={industrySector === "Energy & Power" ? "Energy Tariff / Contract Price (Year 1)" : industrySector === "Mining and Natural Resources" ? "Commodity Price (Year 1)" : industrySector === "Healthcare" ? "Service Tariff / Fee (Year 1)" : industrySector === "Real Estate" ? "Rent / Sale Price per Unit (Year 1)" : "Unit Price / Service Fee (Year 1)"} type="number" prefix="$" currency={product.currency || formData.reportingCurrency || "USD ($)"} onChange={(value) => updateRevenueProduct(idx, 'unitPriceYear1', Number(value))} value={product.unitPriceYear1 ?? ""} />
                  {isStandardOrExpert && (
                    <>
                      <InputField label="Volume Growth Rate" type="number" suffix="%" onChange={(value) => updateRevenueProduct(idx, 'volumeGrowthRate', Number(value))} value={product.volumeGrowthRate ?? ""} />
                      <InputField label="Price Escalation Rate" type="number" suffix="%" onChange={(value) => updateRevenueProduct(idx, 'priceEscalationRate', Number(value))} value={product.priceEscalationRate ?? ""} />
                    </>
                  )}
                </>
              )}

              {isTariffModel && (
                <>
                  <InputField label="Capacity Factor" type="number" suffix="%" onChange={(value) => updateRevenueProduct(idx, 'capacityFactor', Number(value))} value={product.capacityFactor ?? ""} />
                  <InputField label="Tariff Rate" type="number" prefix="$" currency={product.currency || formData.reportingCurrency || "USD ($)"} onChange={(value) => updateRevenueProduct(idx, 'tariffRate', Number(value))} value={product.tariffRate ?? ""} />
                  {isStandardOrExpert && (
                    <>
                      <InputField label="Take-or-Pay Minimum" type="number" suffix="%" onChange={(value) => updateRevenueProduct(idx, 'takeOrPayPct', Number(value))} value={product.takeOrPayPct ?? ""} />
                      <InputField label="Tariff Escalation" type="number" suffix="%" onChange={(value) => updateRevenueProduct(idx, 'tariffEscalation', Number(value))} value={product.tariffEscalation ?? ""} />
                    </>
                  )}
                </>
              )}

              {isSubscriptionModel && (
                <>
                  <InputField label="Initial Customers" type="number" onChange={(value) => updateRevenueProduct(idx, 'initialCustomers', Number(value))} value={product.initialCustomers ?? ""} />
                  <InputField label="ARPU (Monthly)" type="number" prefix="$" currency={product.currency || formData.reportingCurrency || "USD ($)"} onChange={(value) => updateRevenueProduct(idx, 'arpuMonthly', Number(value))} value={product.arpuMonthly ?? ""} />
                  {isStandardOrExpert && (
                    <>
                      <InputField label="Customer Growth Rate" type="number" suffix="%/month" onChange={(value) => updateRevenueProduct(idx, 'customerGrowthRate', Number(value))} value={product.customerGrowthRate ?? ""} />
                      <InputField label="Churn Rate" type="number" suffix="%/month" onChange={(value) => updateRevenueProduct(idx, 'churnRate', Number(value))} value={product.churnRate ?? ""} />
                    </>
                  )}
                </>
              )}

              {isRentalModel && (
                <>
                  <InputField label="Number of Units" type="number" onChange={(val) => updateRevenueProduct(idx, 'numberOfUnits', Number(val))} value={product.numberOfUnits ?? formData.numberOfUnits ?? ""} />
                  <InputField label="Rent per Unit/Area" type="number" prefix="$" currency={product.currency || formData.reportingCurrency || "USD ($)"} onChange={(val) => updateRevenueProduct(idx, 'rentPerUnit', Number(val))} value={product.rentPerUnit ?? ""} />
                  {isStandardOrExpert && (
                    <>
                      <InputField label="Occupancy Rate" type="number" suffix="%" onChange={(val) => updateRevenueProduct(idx, 'occupancyRate', Number(val))} value={product.occupancyRate ?? ""} />
                      <InputField label="Lease Escalation Rate" type="number" suffix="%" onChange={(val) => updateRevenueProduct(idx, 'leaseEscalation', Number(val))} value={product.leaseEscalation ?? ""} />
                    </>
                  )}
                </>
              )}

              {isContractModel && (
                <>
                  <InputField label="Annual Contract Value" type="number" prefix="$" currency={product.currency || formData.reportingCurrency || "USD ($)"} onChange={(val) => updateRevenueProduct(idx, 'contractValue', Number(val))} value={product.contractValue ?? ""} />
                  <InputField label="Contract Duration" type="number" suffix="years" onChange={(val) => updateRevenueProduct(idx, 'contractDuration', Number(val))} value={product.contractDuration ?? ""} />
                </>
              )}
            </div>
            
            {(formData?.industrySector === "Real Estate" || projectType === "real_estate") && revModelType !== "Rental/Lease" && isStandardOrExpert && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                 <InputField label="GBA (Gross Building Area)" type="number" suffix="sq.m"
                  value={product.gbaGrossBuildingArea ?? formData?.gbaGrossBuildingArea ?? ""}
                  onChange={(val) => updateRevenueProduct(idx, 'gbaGrossBuildingArea', Number(val))}
                />
                <InputField label="Lettable Area" type="number" suffix="sq.m" calculated
                  value={product.lettableArea ?? formData?.lettableArea ?? ""}
                  onChange={(val) => updateRevenueProduct(idx, 'lettableArea', Number(val))}
                />
              </div>
            )}
            
            {isExpert && (
              <CustomParametersPanel 
                title={`Custom Parameters - ${product.productName || 'Product'}`}
                parameters={product.customParameters || []}
                onAdd={() => {
                  const newParams = [...(product.customParameters || []), {
                    id: Math.random().toString(36).substr(2, 9),
                    name: "", value: 0, unit: "", notes: ""
                  }];
                  updateRevenueProduct(idx, 'customParameters', newParams);
                }}
                onUpdate={(id, field, value) => {
                  const newParams = (product.customParameters || []).map((p: any) => p.id === id ? { ...p, [field]: value } : p);
                  updateRevenueProduct(idx, 'customParameters', newParams);
                }}
                onRemove={(id) => {
                  const newParams = (product.customParameters || []).filter((p: any) => p.id !== id);
                  updateRevenueProduct(idx, 'customParameters', newParams);
                }}
              />
            )}
          </div>
        )
      })}

      {isStandardOrExpert && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="space-y-6 pt-6 border-t border-border"
        >
          <h4 className="text-sm font-semibold text-foreground mb-4">{industrySubType} Contract, Indexation & Revenue Drivers</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label="Receivables Days (DSO)"
              type="number"
              suffix="days"
              defaultValue="45"
              value={formData?.receivablesDaysDso}
              onChange={(val) => updateFormData('receivablesDaysDso', Number(val))}
            />
            {projectType !== "real_estate" && (
              <>
                <InputField
                  label="Revenue Ramp-up Period"
                  type="number"
                  suffix="months"
                  defaultValue="12"
                  value={formData?.revenueRampUpPeriod}
                  onChange={(val) => updateFormData('revenueRampUpPeriod', Number(val))}
                />
                <InputField
                  label="Seasonality Pattern"
                  type="select"
                  options={["None", "Quarterly Peaks", "Summer Peak", "Winter Peak", "Custom"]}
                  defaultValue="None"
                  value={formData?.seasonalityPattern || "None"}
                  onChange={(val) => updateFormData('seasonalityPattern', val)}
                />
              </>
            )}
            {projectType === "real_estate" && (
              <>
                <InputField
                  label="Sales/Absorption Period"
                  type="number"
                  suffix="months"
                  defaultValue="24"
                  value={formData?.salesAbsorptionPeriod}
                  onChange={(val) => updateFormData('salesAbsorptionPeriod', Number(val))}
                />
              </>
            )}
          </div>
        </motion.div>
      )}
    </Card>
  )
}
