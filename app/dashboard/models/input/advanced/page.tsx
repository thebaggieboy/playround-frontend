"use client"

import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  Settings,
  DollarSign,
  Users,
  CreditCard,
  History,
  Info,
  ChevronDown,
  ChevronUp,
  Save,
  Play,
  Copy,
  TrendingUp,
  TrendingDown,
  Target,
  Building2,
  Calculator,
  Percent,
  TrendingUpDown,
  Factory,
  Zap,
  Upload,
  Download,
  FileText,
  BarChart3,
  Plus,
  X,
  Loader2,      // ← ADD THIS LINE
  CheckCircle,
  AlertCircle,
} from "lucide-react"
import { Card } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { selectToken } from "@/features/token/tokenSlice"
import { useSelector } from "react-redux"
import { useToast } from "@/hooks/use-toast"
import { toast as sonnerToast } from "sonner"
import Link from 'next/link'
import { InputField, InputNumberFormatProvider } from "../../../../../components/forms/advanced/InputField"
import { RevenueForm } from "../../../../../components/forms/advanced/RevenueForm"
import { OpexForm } from "../../../../../components/forms/advanced/OpexForm"
import { CapexForm } from "../../../../../components/forms/advanced/CapexForm"
import { MacroForm } from "../../../../../components/forms/advanced/MacroForm"
import { DebtForm } from "../../../../../components/forms/advanced/DebtForm"
import { TaxForm } from "../../../../../components/forms/advanced/TaxForm"
import { WorkingCapitalForm } from "../../../../../components/forms/advanced/WorkingCapitalForm"
import { DepreciationForm } from "../../../../../components/forms/advanced/DepreciationForm"
import { DividendForm } from "../../../../../components/forms/advanced/DividendForm"
import { ValuationForm } from "../../../../../components/forms/advanced/ValuationForm"
import { IndustryLibraryFields } from "../../../../../components/forms/advanced/IndustryLibraryFields"

import {
  getIndustryCapacityUnits,
  getIndustryFormCopy,
  getIndustryLibraryMetadata,
  getIndustryLibrarySchema,
  getIndustryRevenueUnits,
  INDUSTRY_SUB_TYPES,
} from "../../../../../components/forms/advanced/IndustryConfig"
// API Configuration
import { API_BASE_URL } from "@/lib/api"
import {
  fetchParameterLibrary,
  getRequiredFormFieldsFromLibrary,
  hydrateScenarioFromLibrary,
  buildSectionPayloadFromLibrary,
  type ParameterLibraryResponse,
} from "@/lib/library"



type TabType =
  | "project"
  | "macro"
  | "revenue"
  | "opex"
  | "capex"
  | "debt"
  | "tax"
  | "working-capital"
  | "depreciation"
  | "dividend"
  | "valuation"

type ScenarioType = "base" | "upside" | "downside"

type IncompleteInput = {
  section: string
  label: string
}

const FORM_SECTIONS: Array<{ name: string; fields: string[] }> = [
  { name: "Project information", fields: ["projectName", "projectLocation", "industrySector", "industrySubType", "industryCustomName", "projectType", "projectCommencementDate", "constructionStartDate", "constructionDurationMonths", "operationsStartDate", "operationsDurationYears", "totalCapacity", "capacityUnit", "maximumPlantAvailability", "availabilityDuringTam", "commissioningAvailability", "factoryCapacityMultiplier"] },
  { name: "Macro assumptions", fields: ["reportingCurrency", "fxSource", "numberFormat", "numberDecimalPlaces", "exchangeRate", "baseYear", "periodicity", "numberOfYears", "localInflationRate", "foreignInflationRate", "discountRateWacc", "riskFreeRate", "benchmarkRateType", "benchmarkRateValue", "terminalGrowthRate", "modelTolerance", "longtermTargetInflation", "revenueOpexEscalationUsd", "contingencyBuffer"] },
  { name: "Revenue", fields: ["revenueProducts"] },
  { name: "Operating expenses", fields: ["totalHeadcount", "averageAnnualSalary", "salaryEscalationRate", "benefitsPayrollTaxPct", "powerElectricityCostAnnual", "utilitiesEscalationRate", "regularMaintenancePctRevenue", "insuranceAnnual", "marketingSalesPctRevenue", "waterGasUtilitiesAnnual", "administrativeExpensesAnnual", "rentFacilitiesAnnual", "technologySoftwareAnnual"] },
  { name: "Capital expenditure", fields: ["landCost", "constructionBuildingCost", "equipmentMachineryCost", "ffeCost", "contingencyPct", "professionalFeesPct", "permitsApprovalsPct", "vatOnConstructionPct"] },
  { name: "Debt & financing", fields: ["equityPercentage", "debtPercentage", "baseRateType", "baseRateValue", "interestMarginSpread", "loanTenorYears"] },
  { name: "Tax", fields: ["corporateIncomeTaxRate", "vatSalesTaxRate"] },
  { name: "Working capital", fields: ["receivablesDaysDso", "inventoryDaysDio", "payablesDaysDpo", "payablesDaysDpo2", "minimumCashBalance"] },
  { name: "Depreciation", fields: ["depreciationMethod"] },
  { name: "Dividend policy", fields: ["dividendPayoutRatioPct"] },
  { name: "Valuation", fields: ["exitYear", "exitMultipleEvEbitda", "terminalGrowthRatePct", "discountRateNpvPct", "targetIrrPct"] },
]

const SECTION_TAB_BY_NAME: Record<string, TabType> = {
  "Project information": "project",
  "Project library inputs": "project",
  "Macro assumptions": "macro",
  "Macro library inputs": "macro",
  Revenue: "revenue",
  "Revenue library inputs": "revenue",
  "Operating expenses": "opex",
  "Opex library inputs": "opex",
  "Capital expenditure": "capex",
  "Capex library inputs": "capex",
  "Debt & financing": "debt",
  "Financing library inputs": "debt",
  Tax: "tax",
  "Tax library inputs": "tax",
  "Working capital": "working-capital",
  "Working capital library inputs": "working-capital",
  Depreciation: "depreciation",
  "Depreciation library inputs": "depreciation",
  "Dividend policy": "dividend",
  "Dividend library inputs": "dividend",
  Valuation: "valuation",
  "Valuation library inputs": "valuation",
}

const humanizeInputName = (name: string) =>
  name.replace(/([a-z0-9])([A-Z])/g, "$1 $2").replace(/[_-]+/g, " ").replace(/^./, (letter) => letter.toUpperCase())

const OPTIONAL_FORM_FIELDS = new Set([
  "projectLocation",
  "industryCustomName",
  "factoryCapacityMultiplier",
  "availabilityDuringTam",
  "numberFormat",
  "numberDecimalPlaces",
  "fxSource",
])

const isIncompleteValue = (value: unknown) => {
  if (value === null || value === undefined) return true
  if (typeof value === "string") return value.trim() === ""
  if (typeof value === "number") return !Number.isFinite(value)
  return false
}

function getIncompleteInputs(
  formData: FormData,
  serverLibrary: ParameterLibraryResponse | null = null,
): IncompleteInput[] {
  const missing: IncompleteInput[] = []
  const sectionByField = new Map(
    FORM_SECTIONS.flatMap(({ name, fields }) => fields.map((field) => [field, name] as const)),
  )

  const sectionDisplayByApi: Record<string, string> = {
    project_info: "Project information",
    macro_assumptions: "Macro assumptions",
    revenue_products: "Revenue",
    operating_expenses: "Operating expenses",
    capital_expenditure: "Capital expenditure",
    debt_financing: "Debt & financing",
    tax_assumptions: "Tax",
    working_capital: "Working capital",
    dividend_policy: "Dividend policy",
    exit_valuation: "Valuation",
  }
  const libraryRequired = getRequiredFormFieldsFromLibrary(serverLibrary, formData.industrySector)
  const fieldsToValidate: Array<{ field: string; section: string; label: string }> =
    libraryRequired.length > 0
      ? libraryRequired
          .filter(
            (item) =>
              item.formField !== "constructionDrawdownSchedule" &&
              !OPTIONAL_FORM_FIELDS.has(item.formField) &&
              !(formData.industrySector !== "Real Estate" && item.formField === "preSalesOffPlanPct"),
          )
          .map((item) => ({
            field: item.formField,
            section: sectionDisplayByApi[item.section] ?? sectionByField.get(item.formField) ?? "Additional model inputs",
            label: item.label,
          }))
      : Array.from(sectionByField.entries())
          .filter(
            ([field]) =>
              field !== "industryLibraryInputs" &&
              field !== "revenueProducts" &&
              !field.startsWith("templateOpex_") &&
              !OPTIONAL_FORM_FIELDS.has(field),
          )
          .map(([field, section]) => ({ field, section, label: humanizeInputName(field) }))

  for (const { field, section, label } of fieldsToValidate) {
    const value = (formData as unknown as Record<string, unknown>)[field]
    if (isIncompleteValue(value)) {
      missing.push({ section, label })
    }
  }

  const positiveRequirements: Array<[keyof FormData, string, string]> = [
    ["constructionDurationMonths", "Project information", "Construction duration must be greater than zero"],
    ["operationsDurationYears", "Project information", "Operations duration must be greater than zero"],
    ["totalCapacity", "Project information", "Rated capacity must be greater than zero"],
    ["exchangeRate", "Macro assumptions", "Enter a positive exchange rate"],
    ["baseYear", "Macro assumptions", "Enter a valid base year"],
    ["numberOfYears", "Macro assumptions", "Forecast length must be greater than zero"],
    ["discountRateWacc", "Macro assumptions", "Discount rate must be greater than zero"],
  ]
  for (const [field, section, label] of positiveRequirements) {
    const value = Number(formData[field])
    if (!Number.isFinite(value) || value <= 0) missing.push({ section, label })
  }
  if (
    formData.operationsStartDate
    && formData.constructionEndDate
    && formData.operationsStartDate < formData.constructionEndDate
  ) {
    missing.push({
      section: "Project information",
      label: "Operations start date cannot be earlier than construction completion date",
    })
  }

  const equityPercentage = Number(formData.equityPercentage)
  const debtPercentage = Number(formData.debtPercentage)
  if (
    !Number.isFinite(equityPercentage)
    || !Number.isFinite(debtPercentage)
    || equityPercentage < 0
    || debtPercentage < 0
    || equityPercentage > 100
    || debtPercentage > 100
    || Math.abs(equityPercentage + debtPercentage - 100) > 0.001
  ) {
    missing.push({ section: "Debt & financing", label: "Debt and equity percentages must total 100%" })
  }
  const drawdownValues = [
    Number(formData.drawdownYear1 ?? 0),
    Number(formData.drawdownYear2 ?? 0),
    Number(formData.drawdownYear3 ?? 0),
    Number(formData.drawdownYear4 ?? 0),
    Number(formData.drawdownYear5 ?? 0),
  ]
  const drawdownTotal = drawdownValues.reduce<number>((total, percentage) => total + percentage, 0)
  if (!Number.isFinite(drawdownTotal) || Math.abs(drawdownTotal - 100) > 0.001) {
    missing.push({ section: "Capital expenditure", label: "Construction drawdown percentages must total 100%" })
  }
  const constructionDurationMonths = Number(formData.constructionDurationMonths ?? 0)
  const constructionYears = Math.max(constructionDurationMonths > 0 ? Math.ceil(constructionDurationMonths / 12) : 1, 1)
  const lastNonZeroDrawdownYear = drawdownValues.reduce((last, pct, idx) => (pct > 0 ? idx + 1 : last), 0)
  if (lastNonZeroDrawdownYear > constructionYears) {
    missing.push({
      section: "Capital expenditure",
      label: `Construction drawdown extends to year ${lastNonZeroDrawdownYear}, exceeding the ${constructionYears}-year construction period`,
    })
  }
  const preSalesPercentage = Number(formData.preSalesOffPlanPct ?? 0)
  if (!Number.isFinite(preSalesPercentage) || preSalesPercentage < 0 || preSalesPercentage > 100) {
    missing.push({ section: "Debt & financing", label: "Real Estate pre-sales must be between 0% and 100%" })
  } else if (formData.industrySector !== "Real Estate" && preSalesPercentage !== 0) {
    missing.push({ section: "Debt & financing", label: "Off-plan pre-sales are only supported for Real Estate projects" })
  }

  const solarP50Yield = formData.industryLibraryInputs[
    `${formData.industrySector}:${formData.industrySubType}:project`
  ]?.p50Yield
  for (const [index, product] of formData.revenueProducts.entries()) {
    const productLabel = product.productName?.trim() || `Product ${index + 1}`
    for (const field of ["productName", "unitOfMeasure", "volumeGrowthRate", "priceEscalationRate"] as const) {
      const value = product[field]
      if (isIncompleteValue(value)) {
        missing.push({ section: "Revenue", label: `${productLabel}: ${humanizeInputName(field)}` })
      }
    }
    const isPropertySale = Number(product.numberOfUnits ?? product.number_of_units ?? formData.numberOfUnits) > 0
      && Number(product.salePricePerUnit ?? product.sale_price_per_unit ?? formData.salePricePerUnit) > 0
    const hasLibraryGeneration = Number(solarP50Yield) > 0 &&
      String(product.unitOfMeasure ?? "").toLowerCase().startsWith("mwh")
    if (!isPropertySale && !hasLibraryGeneration && (!Number.isFinite(product.year1SalesVolume) || product.year1SalesVolume <= 0)) {
      missing.push({ section: "Revenue", label: `${productLabel}: Sales volume / production` })
    }
    if (!isPropertySale && (!Number.isFinite(product.unitPriceYear1) || product.unitPriceYear1 <= 0)) {
      missing.push({ section: "Revenue", label: `${productLabel}: Unit price` })
    }
  }

  const activeIndustryScope = `${formData.industrySector}:${formData.industrySubType}:`
  for (const [scope, values] of Object.entries(formData.industryLibraryInputs ?? {})) {
    if (!scope.startsWith(activeIndustryScope)) continue
    const section = `${humanizeInputName(scope.split(":").at(-1) ?? "industry")} library inputs`
    const libraryFields = Object.entries(values).filter(([field]) =>
      !["sourceTier", "sourceReference", "sourceDate", "licence"].includes(field),
    )
    for (const [field, value] of libraryFields) {
      if (isIncompleteValue(value)) {
        missing.push({ section, label: humanizeInputName(field) })
      }
    }

    const hasNumericValue = libraryFields.some(([, value]) => typeof value === "number")
    if (!hasNumericValue) continue

    const tier = String(values.sourceTier ?? "")
    const validTiers = [
      "Tier 1: Official and primary",
      "Tier 2: Institutional and industry",
      "Tier 3: Commercial data",
      "Tier 4: Market and user data",
    ]
    const sourceMissing = !validTiers.includes(tier) || !String(values.sourceReference ?? "").trim()
    if (sourceMissing) {
      if (!validTiers.includes(tier)) missing.push({ section, label: "Valid source tier" })
      if (!String(values.sourceReference ?? "").trim()) missing.push({ section, label: "Source / reference" })
    }
    if (tier.startsWith("Tier 1") || tier.startsWith("Tier 2") || tier.startsWith("Tier 3")) {
      const sourceDate = String(values.sourceDate ?? "").trim()
      const parsedSourceDate = new Date(`${sourceDate}T00:00:00Z`)
      if (
        !/^\d{4}-\d{2}-\d{2}$/.test(sourceDate) ||
        Number.isNaN(parsedSourceDate.getTime()) ||
        parsedSourceDate.toISOString().slice(0, 10) !== sourceDate
      ) {
        missing.push({ section, label: "Valid publication / source date" })
      }
      if (!String(values.licence ?? "").trim()) missing.push({ section, label: "Licence / usage rights" })
    }
  }

  return missing
}

function getIncompleteInputCount(
  formData: FormData,
  serverLibrary: ParameterLibraryResponse | null = null,
) {
  const missing = getIncompleteInputs(formData, serverLibrary)
  const libRequired = getRequiredFormFieldsFromLibrary(serverLibrary, formData.industrySector)
  const requiredFields = libRequired.length > 0
    ? libRequired
        .map((item) => item.formField)
        .filter((field) =>
          field !== "constructionDrawdownSchedule" &&
          !OPTIONAL_FORM_FIELDS.has(field) &&
          !(formData.industrySector !== "Real Estate" && field === "preSalesOffPlanPct"),
        )
    : FORM_SECTIONS
        .flatMap(({ fields }) => fields)
        .filter((field) =>
          field !== "industryLibraryInputs" &&
          field !== "revenueProducts" &&
          !field.startsWith("templateOpex_") &&
          !OPTIONAL_FORM_FIELDS.has(field),
        )
  const revenueFieldCount = formData.revenueProducts.length * 6
  const activeIndustryScope = `${formData.industrySector}:${formData.industrySubType}:`
  const activeLibraryInputs = Object.entries(formData.industryLibraryInputs)
    .filter(([scope]) => scope.startsWith(activeIndustryScope))
    .map(([, values]) => values)
  const libraryFieldCount = activeLibraryInputs.reduce((count, values) => {
    const libraryValues = Object.entries(values).filter(([field]) =>
      !["sourceTier", "sourceReference", "sourceDate", "licence"].includes(field),
    )
    const hasNumericValue = libraryValues.some(([, value]) => typeof value === "number")
    if (!hasNumericValue) return count + libraryValues.length
    const tier = String(values.sourceTier ?? "")
    return count + libraryValues.length + 2 + (tier.startsWith("Tier 1") || tier.startsWith("Tier 2") || tier.startsWith("Tier 3") ? 2 : 0)
  }, 0)
  const totalFields = requiredFields.length + revenueFieldCount + libraryFieldCount
  return {
    missing,
    percentage: missing.length === 0
      ? 100
      : totalFields
        ? Math.max(0, Math.round(((totalFields - missing.length) / totalFields) * 100))
        : 0,
  }
}

const calculateConstructionEndDate = (startDate: string, durationMonths: number) => {
  const [year, month, day] = startDate.split("-").map(Number)
  if (![year, month, day, durationMonths].every(Number.isFinite) || durationMonths < 0 || !Number.isInteger(durationMonths)) {
    return ""
  }

  const targetMonth = new Date(Date.UTC(year, month - 1 + durationMonths, 1))
  const lastDayOfMonth = new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth() + 1, 0)).getUTCDate()
  return new Date(Date.UTC(targetMonth.getUTCFullYear(), targetMonth.getUTCMonth(), Math.min(day, lastDayOfMonth)))
    .toISOString()
    .slice(0, 10)
}

interface FormData {
  // Project Information
  projectName: string
  projectLocation: string
  industrySector: string
  industrySubType: string
  industryCustomName: string
  industryLibraryInputs: Record<string, Record<string, string | number>>
  projectType: string
  projectCommencementDate: string
  constructionStartDate: string
  constructionDurationMonths: number
  operationsStartDate: string
  operationsDurationYears: number
  totalCapacity: number
  capacityUnit: string
  phase_1_capacity?: number
  phase_2_capacity?: number
  lettableArea?: number
  maximumPlantAvailability: number
  availabilityDuringTam: number
  commissioningAvailability: number
  factoryCapacityMultiplier: number

  // Macro Assumptions
  reportingCurrency: string
  fxSource: "Manual" | "OANDA"
  numberFormat: string
  numberDecimalPlaces: number
  exchangeRate: number | ""
  baseYear: number
  periodicity: string
  numberOfYears: number
  localInflationRate: number
  foreignInflationRate: number
  discountRateWacc: number
  riskFreeRate: number
  benchmarkRateType: string
  benchmarkRateValue: number
  terminalGrowthRate: number

  // Revenue Products (dynamic)
  revenueProducts: Array<{
    productOrder: number
    productName: string
    unitOfMeasure: string
    year1SalesVolume: number
    unitPriceYear1: number
    volumeGrowthRate: number
    priceEscalationRate: number
    revenueModelType?: string
    currency?: string
    capacityFactor?: number
    tariffRate?: number
    takeOrPayPct?: number
    tariffEscalation?: number
    initialCustomers?: number
    arpuMonthly?: number
    customerGrowthRate?: number
    churnRate?: number
    numberOfUnits?: number
    number_of_units?: number
    rentPerUnit?: number
    salePricePerUnit?: number
    occupancyRate?: number
    leaseEscalation?: number
    contractValue?: number
    contractDuration?: number
    gbaGrossBuildingArea?: number
    gba_gross_building_area?: number
    lettableArea?: number
    lettable_area?: number
    sale_price_per_unit?: number
    receivables_days_dso?: number
    revenue_rampup_months?: number
    seasonal_adjustment_factor?: number
    seasonalityPattern?: string
    seasonality_pattern?: string
    sales_absorption_period_months?: number
    presales_offplan_percentage?: number
    customParameters?: unknown[]
  }>

  // Operating Expenses
  totalHeadcount: number
  averageAnnualSalary: number
  salaryEscalationRate: number
  benefitsPayrollTaxPct: number
  powerElectricityCostAnnual: number
  utilitiesEscalationRate: number
  regularMaintenancePctRevenue: number
  insuranceAnnual: number
  marketingSalesPctRevenue: number

  // Capital Expenditure
  landCost: number
  constructionBuildingCost: number
  equipmentMachineryCost: number
  ffeCost: number
  contingencyPct: number
  professionalFeesPct: number
  permitsApprovalsPct: number
  vatOnConstructionPct: number

  // Debt Financing
  equityPercentage: number
  debtPercentage: number
  baseRateType: string
  baseRateValue: number
  interestMarginSpread: number
  loanTenorYears: number

  // Tax Assumptions
  corporateIncomeTaxRate: number
  vatSalesTaxRate: number

  // Working Capital
  receivablesDaysDso: number
  inventoryDaysDio: number
  payablesDaysDpo: number

  // Depreciation (simplified)
  depreciationMethod: string

  // Dividend Policy
  dividendPayoutRatioPct: number

  // Exit Valuation
  exitYear: number
  exitMultipleEvEbitda: number
  terminalGrowthRatePct: number
  discountRateNpvPct: number
  targetIrrPct: number
  constructionEndDate: string           // ← ADD
  modelTolerance: number                // ← ADD
  longtermTargetInflation: number       // ← ADD
  revenueOpexEscalationUsd: number      // ← ADD
  contingencyBuffer: number             // ← ADD
  waterGasUtilitiesAnnual: number       // ← ADD
  administrativeExpensesAnnual: number  // ← ADD
  rentFacilitiesAnnual: number          // ← ADD
  technologySoftwareAnnual: number      // ← ADD
  professionalFeesAnnual: number        // ← ADD
  payablesDaysDpo2: number              // ← ADD (for working capital)
  minimumCashBalance: number
  // Auto-added properties
  administrativeExpenses?: any;
  amenitiesCost?: any;
  annualAllowance?: any;
  apartmentConstruction?: any;
  assetSaleValueIfApplicable?: any;
  baseRate?: any;
  benefitsPayrollTax?: any;
  capitalizeInterestDuringConstruction?: any;
  commitmentFee?: any;
  constructionLoanInterestRate?: any;
  contingency?: any;
  daysInYear?: any;
  hoursInYear?: any;
  discountRateForNpv?: any;
  dividendPaymentFrequency?: any;
  dividendPayoutRatio?: any;
  dividendReinvestmentOption?: any;
  dividendWithholdingTax?: any;
  drawdownFrequency?: any;
  drawdownLinkedTo?: any;
  dsraFundingSource?: any;
  dsraRequirement?: any;
  educationTax?: any;
  equipmentMachinery?: any;
  expansionCapexIfApplicable?: any;
  fuelGasCost?: any;
  furnitureFixturesEquipmentFfe?: any;
  gbaGrossBuildingArea?: any;
  gracePeriod?: any;
  hotelCommercialConstruction?: any;
  hoursInDay?: any;
  initialAllowance?: any;
  initialWorkingCapitalAmount?: any;
  initialWorkingCapitalPct?: any;
  initialWorkingCapitalPctOfOpex?: any;
  interestRateType?: any;
  variableCostPctRevenue?: any;
  landValue?: any;
  loanTenor?: any;
  longTermTargetInflation?: any;
  marketShareTarget?: any;
  marketingSales?: any;
  minimumCashBeforeDividend?: any;
  minimumDscrForDividend?: any;
  minimumLlcrForDividend?: any;
  minimumMoic?: any;
  minimumTaxRate?: any;
  multiStoreyCarParkCost?: any;
  numberOfPhases?: any;
  numberOfUnits?: any;
  overallWeightedAverageLife?: any;
  pEMultiple?: any;
  paybackPeriodTarget?: any;
  permitsApprovals?: any;
  phaseICapacity?: any;
  phaseIiCapacity?: any;
  powerElectricityCost?: any;
  preSalesOffPlanPct?: any;
  preferredDividendRate?: any;
  priceBookMultiple?: any;
  professionalFees?: any;
  propertyManagement?: any;
  rawMaterialCostPerUnit?: any;
  rawMaterialPriceEscalation?: any;
  regularMaintenance?: any;
  rentFacilities?: any;
  repaymentType?: any;
  replacementCapex?: any;
  residualValue?: any;
  revenueMultiple?: any;
  revenueOpexEscalationRateUsd?: any;
  revenueRampUpPeriod?: any;
  salePricePerUnit?: any;
  salesAbsorptionPeriod?: any;
  seasonalAdjustmentFactor?: any;
  seasonalityPattern?: string;
  shareBuybackProvision?: any;
  tamFrequency?: any;
  targetEquityIrr?: any;
  targetIrr?: any;
  targetProjectIrr?: any;
  taxHolidayPeriod?: any;
  taxLossCarryforwardPeriod?: any;
  technologySoftware?: any;
  transactionCosts?: any;
  turnAroundMaintenanceTamCost?: any;
  upfrontFees?: any;
  usefulLife?: any;
  valuationMethod?: any;
  value?: any;
  variableCostAsPctOfRevenue?: any;
  vatOnConstruction?: any;
  waterGasUtilities?: any;
  wcReserveAccount?: any;
  whtOnDividends?: any;
  whtOnInterest?: any;
  whtOnRent?: any;
  whtOnServices?: any;
  workingCapitalAsPctOfRevenue?: any;
  workingCapitalFunding?: any;
  year1?: any;
  year2?: any;
  year3?: any;
  property_management_pct?: number
  tam_cost?: number
  tam_frequency?: number
  customOpexItems?: unknown[]
  customParametersOpex?: unknown[]
  buildingCivilWorks?: number
  plantMachineryEquipment?: number
  ffeFurnitureFixtures?: number
  vehiclesItEquipment?: number
  projectContingency?: number
  preOperatingExpenses?: number
  carpark_cost?: number
  amenities_cost?: number
  apartment_construction_cost?: number
  hotel_commercial_cost?: number
  drawdownYear1?: number
  drawdownYear2?: number
  drawdownYear3?: number
  drawdownYear4?: number
  drawdownYear5?: number
  replacement_capex_pct_revenue?: number
  expansion_capex?: number
  customCapexItems?: unknown[]
  customParametersCapex?: unknown[]
  gracePeriodMonths?: number
  dsraRequirementMonths?: number
  upfrontFeesPct?: number
  commitmentFeePct?: number
  customDebtTranches?: unknown[]
  customParametersDebt?: unknown[]
  taxHolidayYears?: number
  whtDividends?: number
  whtInterest?: number
  whtServices?: number
  whtRent?: number
  educationTaxPct?: number
  taxLossCarryforwardYears?: number
  initialAllowancePct?: number
  annualAllowancePct?: number
  customTaxes?: unknown[]
  customParametersTax?: unknown[]
  assetClassDepreciation?: unknown[]
  customParametersDepreciation?: unknown[]

}

type ApiRecord = Record<string, unknown>

function asApiRecord(value: unknown): ApiRecord {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? value as ApiRecord
    : {}
}

function getApiErrorMessage(value: unknown, fallback: string): string {
  if (typeof value === "string" && value.trim()) return value
  if (Array.isArray(value)) {
    const messages = value
      .map((item) => getApiErrorMessage(item, ""))
      .filter(Boolean)
    if (messages.length > 0) return messages.join("; ")
  } else if (value !== null && typeof value === "object") {
    const record = value as ApiRecord
    for (const key of ["detail", "error", "message"]) {
      const message = getApiErrorMessage(record[key], "")
      if (message) return message
    }
    const fieldErrors = Object.entries(record)
      .map(([field, errors]) => {
        const message = getApiErrorMessage(errors, "")
        return message ? `${humanizeInputName(field)}: ${message}` : ""
      })
      .filter(Boolean)
    if (fieldErrors.length > 0) return fieldErrors.join("; ")
  }
  return fallback
}

function normalizeApiFormValue(value: unknown): unknown {
  if (typeof value !== "string" || value.trim() === "") return value
  const numericValue = Number(value)
  return Number.isFinite(numericValue) ? numericValue : value
}

function mapApiSection(section: unknown, aliases: Record<string, string[]> = {}): ApiRecord {
  const mapped: ApiRecord = {}
  for (const [apiField, value] of Object.entries(asApiRecord(section))) {
    if (value === null || value === undefined || (typeof value === "string" && value.trim() === "")) {
      continue
    }
    const formValue = normalizeApiFormValue(value)
    const formField = apiField.replace(/_([a-z0-9])/g, (_, character: string) => character.toUpperCase())
    mapped[formField] = formValue
    for (const alias of aliases[apiField] ?? []) mapped[alias] = formValue
  }
  return mapped
}

function scenarioInputsToFormData(scenario: ApiRecord): Partial<FormData> {
  const mapped: ApiRecord = {
    ...mapApiSection(scenario.project_info, {
      phase_1_capacity: ["phase_1_capacity", "phaseICapacity"],
      phase_2_capacity: ["phase_2_capacity", "phaseIiCapacity"],
    }),
    ...mapApiSection(scenario.macro_assumptions),
    ...mapApiSection(scenario.operating_expenses, {
      property_management_pct: ["property_management_pct", "propertyManagement"],
      tam_cost: ["tam_cost", "turnAroundMaintenanceTamCost"],
      tam_frequency_years: ["tam_frequency", "tamFrequency"],
      raw_material_cost_per_unit: ["rawMaterialCostPerUnit"],
      fuel_gas_cost_per_mmbtu: ["fuelGasCost"],
      power_electricity_cost_annual: ["powerElectricityCost"],
      water_gas_utilities_annual: ["waterGasUtilities"],
      benefits_payroll_tax_pct: ["benefitsPayrollTax"],
      regular_maintenance_pct_revenue: ["regularMaintenance"],
      marketing_sales_pct_revenue: ["marketingSales"],
      administrative_expenses_annual: ["administrativeExpenses"],
      rent_facilities_annual: ["rentFacilities"],
      technology_software_annual: ["technologySoftware"],
      professional_fees_annual: ["professionalFees"],
    }),
    ...mapApiSection(scenario.capital_expenditure, {
      land_cost: ["landValue"],
      construction_building_cost: ["buildingCivilWorks"],
      equipment_machinery_cost: ["plantMachineryEquipment"],
      ffe_cost: ["ffeFurnitureFixtures"],
      year_1_drawdown_pct: ["drawdownYear1"],
      year_2_drawdown_pct: ["drawdownYear2"],
      year_3_drawdown_pct: ["drawdownYear3"],
      initial_working_capital: ["initialWorkingCapitalAmount"],
      replacement_capex_pct_revenue: ["replacement_capex_pct_revenue", "replacementCapex"],
      expansion_capex: ["expansion_capex", "expansionCapexIfApplicable"],
    }),
    ...mapApiSection(scenario.debt_financing, {
      offplan_presales_percentage: ["preSalesOffPlanPct"],
      base_rate_type: ["baseRate"],
      loan_tenor_years: ["loanTenor"],
      grace_period_months: ["gracePeriodMonths", "gracePeriod"],
      dsra_requirement_months: ["dsraRequirementMonths", "dsraRequirement"],
      upfront_fees_pct: ["upfrontFees"],
      commitment_fee_pct: ["commitmentFee"],
    }),
    ...mapApiSection(scenario.tax_assumptions, {
      tax_holiday_years: ["taxHolidayPeriod"],
      education_tax_pct: ["educationTax"],
      wht_dividends: ["whtDividends", "whtOnDividends"],
      wht_interest: ["whtInterest", "whtOnInterest"],
      wht_services: ["whtServices", "whtOnServices"],
      wht_rent: ["whtRent", "whtOnRent"],
      initial_allowance_pct: ["initialAllowance"],
      annual_allowance_pct: ["annualAllowance"],
      tax_loss_carryforward_years: ["taxLossCarryforwardPeriod"],
    }),
    ...mapApiSection(scenario.working_capital, {
      initial_wc_pct_year1_opex: ["initialWorkingCapitalPct"],
      wc_pct_revenue: ["workingCapitalAsPctOfRevenue"],
      wc_funding_source: ["workingCapitalFunding"],
      wc_reserve_account: ["wcReserveAccount"],
    }),
    ...mapApiSection(scenario.dividend_policy, {
      preferred_dividend_rate_pct: ["preferredDividendRate"],
      dividend_wht_pct: ["dividendWithholdingTax"],
    }),
    ...mapApiSection(scenario.exit_valuation, {
      discount_rate_npv_pct: ["discountRateForNpv"],
      target_irr_pct: ["targetIrr"],
      target_equity_irr_pct: ["targetEquityIrr"],
      target_project_irr_pct: ["targetProjectIrr"],
      payback_period_target_years: ["paybackPeriodTarget"],
      asset_sale_value: ["assetSaleValueIfApplicable"],
      transaction_costs_pct: ["transactionCosts"],
      valuation_method: ["valuationMethod"],
    }),
  }

  const macro = asApiRecord(scenario.macro_assumptions)
  const currency = String(macro.reporting_currency ?? "USD")
  const currencySymbols: Record<string, string> = { USD: "$", NGN: "₦", EUR: "€" }
  mapped.reportingCurrency = `${currency} (${currencySymbols[currency] ?? currency})`

  const projectInfo = asApiRecord(scenario.project_info)
  mapped.hoursInYear = Number(projectInfo.days_in_year ?? 365) * Number(projectInfo.hours_in_day ?? 24)

  const revenueProducts = scenario.revenue_products
  if (Array.isArray(revenueProducts)) {
    mapped.revenueProducts = revenueProducts.map((product, index) => {
      const values = mapApiSection(product)
      return {
        ...values,
        productOrder: Number(values.productOrder ?? index + 1),
        productName: String(values.productName ?? `Product ${index + 1}`),
        unitOfMeasure: String(values.unitOfMeasure ?? ""),
        year1SalesVolume: Number(values.year1SalesVolume ?? 0),
        unitPriceYear1: Number(values.unitPriceYear1 ?? 0),
        volumeGrowthRate: Number(values.volumeGrowthRate ?? 0),
        priceEscalationRate: Number(values.priceEscalationRate ?? 0),
      } as FormData["revenueProducts"][number]
    })
    const firstSeasonality = asApiRecord(revenueProducts[0]).seasonality_pattern
    if (typeof firstSeasonality === "string" && firstSeasonality.trim()) {
      mapped.seasonalityPattern = firstSeasonality
    }
  }

  const capexData = asApiRecord(scenario.capital_expenditure)
  if (Array.isArray(capexData.construction_drawdown_schedule) && capexData.construction_drawdown_schedule.length > 0) {
    capexData.construction_drawdown_schedule.slice(0, 5).forEach((val, idx) => {
      mapped[`drawdownYear${idx + 1}`] = normalizeApiFormValue(val)
    })
  }

  const opexData = asApiRecord(scenario.operating_expenses)
  const sector = String(asApiRecord(scenario.project_info).industry_sector ?? "")
  const subType = String(asApiRecord(scenario.project_info).industry_sub_type ?? "")
  if (sector === "Manufacturing" && opexData.variable_cost_pct_revenue !== undefined && opexData.variable_cost_pct_revenue !== null) {
    const rawMatKey = `templateOpex_${sector}_${subType}_Rawmaterial`.replace(/[^a-zA-Z0-9_]/g, "")
    mapped[rawMatKey] = normalizeApiFormValue(opexData.variable_cost_pct_revenue)
  }

  const depreciationSchedules = scenario.depreciation_schedules
  if (Array.isArray(depreciationSchedules)) {
    mapped.assetClassDepreciation = depreciationSchedules
    const lifeMap: Record<string, string> = {
      buildings: "lifeBuildings",
      equipment: "lifeEquipment",
      ffe: "lifeFfe",
      vehicles_it: "lifeVehicles",
      project_contingency: "lifeContingency",
      pre_operating: "lifePreOp",
    }
    for (const row of depreciationSchedules) {
      const rec = asApiRecord(row)
      const cat = String(rec.asset_category ?? "")
      const targetKey = lifeMap[cat]
      const lifeVal = Number(rec.useful_life_years)
      if (targetKey && Number.isFinite(lifeVal) && lifeVal > 0) {
        mapped[targetKey] = lifeVal
      }
    }
  }

  for (const field of ["share_buyback_provision", "dividend_reinvestment_option", "wc_reserve_account"]) {
    const formField = field.replace(/_([a-z0-9])/g, (_, character: string) => character.toUpperCase())
    const value = mapped[formField]
    if (typeof value === "boolean") mapped[formField] = value ? "Yes" : "No"
  }

  return mapped as Partial<FormData>
}


export default function InputModelPage() {
  const token = useSelector(selectToken)
  const requestedModelId = typeof window === "undefined"
    ? null
    : new URLSearchParams(window.location.search).get("modelId")
  const [activeTab, setActiveTab] = useState<TabType>("project")
  const [activeScenario, setActiveScenario] = useState<ScenarioType>("base")
  const [inputMode, setInputMode] = useState<"essential" | "standard" | "expert">("standard")
  const [projectType, setProjectType] = useState<"manufacturing" | "real_estate" | "energy" | "oil_gas" | "healthcare" | "technology" | "agriculture" | "infrastructure" | "general">("manufacturing")

  // Loading states
  const [isGenerating, setIsGenerating] = useState(false)
  const [isSavingTemplate, setIsSavingTemplate] = useState(false)
  const [isExporting, setIsExporting] = useState(false)
  const [isExportingPdf, setIsExportingPdf] = useState(false)
  const [isSavingDraft, setIsSavingDraft] = useState(false)
  const [isFetchingFxRate, setIsFetchingFxRate] = useState(false)
  const [isCreatedDialogOpen, setIsCreatedDialogOpen] = useState(false)
  const [createdModelId, setCreatedModelId] = useState<number | null>(null)
  const [generationWarnings, setGenerationWarnings] = useState<string[]>([])

  // Model and scenario IDs
  const [modelId, setModelId] = useState<number | null>(null)
  const [scenarioId, setScenarioId] = useState<number | null>(null)
  const [isLoadingExistingModel, setIsLoadingExistingModel] = useState(false)
  const [existingModelLoadError, setExistingModelLoadError] = useState<string | null>(null)
  const [hasCalculationResults, setHasCalculationResults] = useState(false)
  const [serverLibrary, setServerLibrary] = useState<ParameterLibraryResponse | null>(null)

  useEffect(() => {
    const authToken = typeof token === "string" ? token : token?.access
    fetchParameterLibrary(authToken || undefined)
      .then((lib) => setServerLibrary(lib))
      .catch(() => {
        // Fallback silently to bundled defaults when offline
      })
  }, [token])

  // Progress tracking
  const [completionPercentage, setCompletionPercentage] = useState(0)
  const [lastSaved, setLastSaved] = useState<Date | null>(null)
  const [calcStep, setCalcStep] = useState<number>(-1)  // -1 = idle
  const [showInputValidationErrors, setShowInputValidationErrors] = useState(false)

  const { toast } = useToast()

  // Initialize form data with default values
  const [formData, setFormData] = useState<FormData>({
    // Project Information
    projectName: "New Financial Model",
    projectLocation: "",
    industrySector: "Manufacturing",
    industrySubType: "Fertilizer",
    industryCustomName: "",
    industryLibraryInputs: {},
    projectType: "Greenfield",
    projectCommencementDate: "2026-07-01",
    constructionStartDate: "2026-07-01",
    constructionDurationMonths: 36,
    daysInYear: 365,
    hoursInDay: 24,
    hoursInYear: 8760,
    operationsStartDate: "2029-07-01",
    operationsDurationYears: 10,
    totalCapacity: 0,
    capacityUnit: "tons",
    maximumPlantAvailability: 90,
    availabilityDuringTam: 80,
    commissioningAvailability: 60,
    factoryCapacityMultiplier: 1,
    // Macro Assumptions
    reportingCurrency: "USD ($)",
    fxSource: "Manual",
    numberFormat: "1,234.56",
    numberDecimalPlaces: 4,
    exchangeRate: 1,
    baseYear: 2025,
    periodicity: "Annually",
    numberOfYears: 28,
    localInflationRate: 15.0,
    foreignInflationRate: 2.5,
    discountRateWacc: 12.5,
    riskFreeRate: 4.5,
    benchmarkRateType: "SOFR",
    benchmarkRateValue: 5.0,
    terminalGrowthRate: 3.0,

    // Revenue Products
    revenueProducts: [{
      productOrder: 1,
      productName: "Product 1",
      unitOfMeasure: "tons",
      year1SalesVolume: 0,
      unitPriceYear1: 0,
      volumeGrowthRate: 0,
      priceEscalationRate: 0
    }],

    // Operating Expenses
    totalHeadcount: 0,
    averageAnnualSalary: 0,
    salaryEscalationRate: 0,
    benefitsPayrollTaxPct: 0,
    benefitsPayrollTax: 0,
    powerElectricityCostAnnual: 0,
    powerElectricityCost: 0,
    waterGasUtilitiesAnnual: 0,
    waterGasUtilities: 0,
    utilitiesEscalationRate: 0,
    regularMaintenancePctRevenue: 0,
    regularMaintenance: 0,
    insuranceAnnual: 0,
    marketingSalesPctRevenue: 0,
    marketingSales: 0,

    // Capital Expenditure
    landCost: 0,
    constructionBuildingCost: 0,
    equipmentMachineryCost: 0,
    ffeCost: 0,
    contingencyPct: 0,
    professionalFeesPct: 0,
    permitsApprovalsPct: 0,
    vatOnConstructionPct: 0,
    drawdownYear1: 0,
    drawdownYear2: 0,
    drawdownYear3: 0,
    drawdownYear4: 0,
    drawdownYear5: 0,

    // Debt Financing
    equityPercentage: 0,
    debtPercentage: 0,
    baseRateType: "SOFR",
    baseRateValue: 5.0,
    interestMarginSpread: 3.5,
    loanTenorYears: 15,

    // Tax Assumptions
    corporateIncomeTaxRate: 30.0,
    vatSalesTaxRate: 7.5,

    // Working Capital
    receivablesDaysDso: 45,
    inventoryDaysDio: 60,
    payablesDaysDpo: 30,

    // Depreciation
    depreciationMethod: "Straight Line",

    // Dividend Policy
    dividendPayoutRatioPct: 15.0,

    // Exit Valuation
    exitYear: 10,
    exitMultipleEvEbitda: 8.5,
    terminalGrowthRatePct: 3.0,
    discountRateNpvPct: 12.5,
    targetIrrPct: 18.0,
    // ADD THESE:
    constructionEndDate: "2029-07-01",
    modelTolerance: 0.001,
    longtermTargetInflation: 9.0,
    revenueOpexEscalationUsd: 2.5,
    contingencyBuffer: 4.0,
    administrativeExpensesAnnual: 0,
    administrativeExpenses: 0,
    rentFacilitiesAnnual: 0,
    rentFacilities: 0,
    technologySoftwareAnnual: 0,
    technologySoftware: 0,
    professionalFeesAnnual: 0,
    professionalFees: 0,
    payablesDaysDpo2: 30,
    minimumCashBalance: 1000000,
  })
  // Calculate completion percentage based on filled fields (driven by server library when loaded)
  useEffect(() => {
    setCompletionPercentage(getIncompleteInputCount(formData, serverLibrary).percentage)
  }, [formData, serverLibrary])

  useEffect(() => {
    if (showInputValidationErrors) {
      document.getElementById("input-validation-summary")?.scrollIntoView({
        behavior: "smooth",
        block: "center",
      })
    }
  }, [showInputValidationErrors])

  // Update form data handler
  const updateFormData = (field: string, value: any) => {
    setHasCalculationResults(false)
    setFormData(prev => {
      const next = { ...prev, [field]: value }
      if (field === "daysInYear" || field === "hoursInDay") {
        const max = field === "daysInYear" ? 366 : 24
        const numericValue = Number(value)
        const boundedValue = Number.isFinite(numericValue)
          ? Math.min(max, Math.max(1, Math.trunc(numericValue)))
          : field === "daysInYear" ? 365 : 24
        if (field === "daysInYear") next.daysInYear = boundedValue
        else next.hoursInDay = boundedValue
        next.hoursInYear = next.daysInYear * next.hoursInDay
      }
      if (
        field === "projectCommencementDate"
        || field === "constructionStartDate"
        || field === "constructionDurationMonths"
      ) {
        const startDate = field === "projectCommencementDate"
          ? value
          : field === "constructionStartDate"
            ? value
            : prev.constructionStartDate
        if (field === "projectCommencementDate") {
          next.constructionStartDate = value
        }
        const durationMonths = Number(field === "constructionDurationMonths" ? value : prev.constructionDurationMonths)
        const endDate = startDate && Number.isFinite(durationMonths)
          ? calculateConstructionEndDate(startDate, durationMonths)
          : ""
        next.constructionEndDate = endDate
        if (!prev.operationsStartDate || prev.operationsStartDate === prev.constructionEndDate || (endDate && prev.operationsStartDate < endDate)) {
          next.operationsStartDate = endDate
        }
      }
      if (field === "industrySubType") {
        const capacityUnits = getIndustryCapacityUnits(prev.industrySector, value)
        next.capacityUnit = capacityUnits.includes(prev.capacityUnit)
          ? prev.capacityUnit
          : capacityUnits[0]
        const revenueUnits = getIndustryRevenueUnits(prev.industrySector, value)
        next.revenueProducts = prev.revenueProducts.map(product => ({
          ...product,
          unitOfMeasure: revenueUnits.includes(product.unitOfMeasure)
            ? product.unitOfMeasure
            : revenueUnits[0],
        }))
        if (prev.industrySector === "Technology") {
          const scope = `Technology:${value}:project`
          next.industryLibraryInputs = {
            ...prev.industryLibraryInputs,
            [scope]: {
              ...(prev.industryLibraryInputs?.[scope] || {}),
              technologyBusinessModel: value,
            },
          }
        }
      }
      return next
    })
  }

  // Update nested form data (for revenue products)
  const updateRevenueProduct = (index: number, field: string, value: any) => {
    setHasCalculationResults(false)
    setFormData(prev => ({
      ...prev,
      revenueProducts: prev.revenueProducts.map((product, i) =>
        i === index ? { ...product, [field]: value } : product
      )
    }))
  }

  // Add revenue product
  const addRevenueProduct = () => {
    if (formData.revenueProducts.length >= 10) {
      toast({
        title: "Maximum products reached",
        description: "You can add up to 10 revenue products.",
        variant: "destructive"
      })
      return
    }

    setHasCalculationResults(false)
    setFormData(prev => ({
      ...prev,
      revenueProducts: [...prev.revenueProducts, {
        productOrder: prev.revenueProducts.length + 1,
        productName: `Product ${prev.revenueProducts.length + 1}`,
        unitOfMeasure: "units",
        year1SalesVolume: 0,
        unitPriceYear1: 0,
        volumeGrowthRate: 0,
        priceEscalationRate: 0
      }]
    }))
  }

  // Remove revenue product
  const removeRevenueProduct = (index: number) => {
    if (formData.revenueProducts.length <= 1) {
      toast({
        title: "Cannot remove",
        description: "At least one revenue product is required.",
        variant: "destructive"
      })
      return
    }

    setHasCalculationResults(false)
    setFormData(prev => ({
      ...prev,
      revenueProducts: prev.revenueProducts.filter((_, i) => i !== index)
    }))
  }

  // Get auth token safely from Redux
  const getAuthToken = () => {
    if (!token) return '';
    if (typeof token === 'string') return token;
    if (typeof token === 'object' && token.access) return token.access;
    return '';
  }

  useEffect(() => {
    const parsedModelId = Number(requestedModelId)
    if (!requestedModelId) {
      setModelId(null)
      setScenarioId(null)
      setIsLoadingExistingModel(false)
      setExistingModelLoadError(null)
      setHasCalculationResults(false)
      return
    }
    setModelId(null)
    setScenarioId(null)
    if (!Number.isSafeInteger(parsedModelId) || parsedModelId <= 0) {
      setIsLoadingExistingModel(false)
      setExistingModelLoadError("The model link contains an invalid model ID.")
      return
    }
    if (!token) {
      setIsLoadingExistingModel(false)
      setExistingModelLoadError(null)
      return
    }

    const authToken = typeof token === "string" ? token : token.access
    if (!authToken) return

    let isActive = true
    const loadExistingModel = async () => {
      setIsLoadingExistingModel(true)
      setExistingModelLoadError(null)
      try {
        const modelResponse = await fetch(`${API_BASE_URL}/models/${parsedModelId}/`, {
          headers: { Authorization: `JWT ${authToken}` },
        })
        const modelData = asApiRecord(await modelResponse.json().catch(() => ({})))
        if (!modelResponse.ok) {
          throw new Error(String(modelData.detail ?? modelData.error ?? "Could not load this model."))
        }

        const scenarios = Array.isArray(modelData.scenarios) ? modelData.scenarios : []
        const selectedScenario = scenarios
          .map(asApiRecord)
          .find(scenario => scenario.scenario_type === "base") ?? scenarios.map(asApiRecord)[0]
        const selectedScenarioId = Number(asApiRecord(selectedScenario).id)
        if (!Number.isSafeInteger(selectedScenarioId) || selectedScenarioId <= 0) {
          throw new Error("This model has no scenario to edit.")
        }

        const scenarioResponse = await fetch(`${API_BASE_URL}/scenarios/${selectedScenarioId}/`, {
          headers: { Authorization: `JWT ${authToken}` },
        })
        const scenarioData = asApiRecord(await scenarioResponse.json().catch(() => ({})))
        if (!scenarioResponse.ok) {
          throw new Error(String(scenarioData.detail ?? scenarioData.error ?? "Could not load the saved model inputs."))
        }

        if (!isActive) return

        const supportedProjectTypes = [
          "manufacturing", "real_estate", "energy", "oil_gas", "healthcare",
          "technology", "agriculture", "infrastructure", "general",
        ] as const
        if (
          typeof modelData.project_type === "string"
          && supportedProjectTypes.some(projectTypeOption => projectTypeOption === modelData.project_type)
        ) {
          setProjectType(modelData.project_type as typeof supportedProjectTypes[number])
        }
        setFormData(previous => ({
          ...previous,
          ...scenarioInputsToFormData(scenarioData),
          ...hydrateScenarioFromLibrary(serverLibrary, scenarioData),
          projectName: String(modelData.name ?? previous.projectName),
        }))
        setModelId(parsedModelId)
        setScenarioId(selectedScenarioId)
        if (["base", "upside", "downside"].includes(String(scenarioData.scenario_type))) {
          setActiveScenario(scenarioData.scenario_type as ScenarioType)
        }
        setHasCalculationResults(scenarioData.has_calculated_results === true)
      } catch (error) {
        if (!isActive) return
        const message = error instanceof Error ? error.message : "Could not load the saved model inputs."
        setExistingModelLoadError(message)
        sonnerToast.error("Model inputs could not be loaded", { description: message })
      } finally {
        if (isActive) setIsLoadingExistingModel(false)
      }
    }

    void loadExistingModel()
    return () => {
      isActive = false
    }
  }, [token, requestedModelId])

  const fetchOandaRate = async () => {
    const quote = formData.reportingCurrency.split(" ")[0]
    if (quote === "USD") {
      setFormData(prev => ({ ...prev, exchangeRate: 1, fxSource: "OANDA" }))
      return
    }

    setIsFetchingFxRate(true)
    try {
      const response = await fetch(`${API_BASE_URL}/models/oanda-rate/?quote=${encodeURIComponent(quote)}`, {
        headers: { Authorization: `JWT ${getAuthToken()}` },
      })
      const result = await response.json()
      if (!response.ok) throw new Error(result.detail || "Could not fetch an OANDA exchange rate.")

      setFormData(prev => ({ ...prev, exchangeRate: Number(result.rate), fxSource: "OANDA" }))
      toast({ title: "OANDA rate updated", description: `1 USD = ${result.rate} ${quote}` })
    } catch (error: any) {
      toast({ title: "OANDA rate unavailable", description: error.message || "Enter the exchange rate manually.", variant: "destructive" })
    } finally {
      setIsFetchingFxRate(false)
    }
  }

  // Transform form data to API format
    const transformToAPIFormat = () => {
      const solarP50Yield = formData.industryLibraryInputs[
        `${formData.industrySector}:${formData.industrySubType}:project`
      ]?.p50Yield
      const templateOpexMap = Object.entries(formData)
        .filter(([key]) => key.startsWith("templateOpex_"))
        .reduce<Record<string, unknown>>((acc, [key, value]) => {
          acc[key] = value
          return acc
        }, {})
      const rawMaterialTemplateKey = `templateOpex_${formData.industrySector}_${formData.industrySubType}_Rawmaterial`.replace(/[^a-zA-Z0-9_]/g, "")
      const manufacturingRawMaterialPct =
        formData.industrySector === "Manufacturing"
          ? (formData as any)[rawMaterialTemplateKey] ??
            Object.entries(templateOpexMap).find(([k]) => k.endsWith("_Rawmaterial"))?.[1]
          : undefined
      const rawDrawdowns = [
        Number(formData.drawdownYear1 ?? 0),
        Number(formData.drawdownYear2 ?? 0),
        Number(formData.drawdownYear3 ?? 0),
        Number(formData.drawdownYear4 ?? 0),
        Number(formData.drawdownYear5 ?? 0),
      ]
      let lastNonZeroIdx = 2
      rawDrawdowns.forEach((v, i) => {
        if (v !== 0) lastNonZeroIdx = Math.max(lastNonZeroIdx, i)
      })
      const constructionDrawdownSchedule = rawDrawdowns.slice(0, lastNonZeroIdx + 1)
      const hasBaseRate = formData.baseRateValue !== undefined && formData.baseRateValue !== null && String(formData.baseRateValue).trim() !== ""
      const hasMargin = formData.interestMarginSpread !== undefined && formData.interestMarginSpread !== null && String(formData.interestMarginSpread).trim() !== ""
      const typedBaseRate = hasBaseRate ? Number(formData.baseRateValue) : NaN
      const typedMargin = hasMargin ? Number(formData.interestMarginSpread) : NaN
      const derivedDebtRate =
        Number.isFinite(typedBaseRate) && Number.isFinite(typedMargin)
          ? typedBaseRate + typedMargin
          : null
      const defaultDepMethodMap: Record<string, string> = {
        "Straight Line": "straight_line",
        "Declining Balance": "declining_balance",
        "Sum of Years Digits": "sum_of_years",
      }
      const mappedDefaultDepMethod =
        defaultDepMethodMap[String(formData.depreciationMethod ?? "")] ?? "straight_line"
    return {
      project_info: {
        project_name: formData.projectName,
        project_location: formData.projectLocation,
        industry_sector: formData.industrySector,
        industry_sub_type: formData.industrySubType,
        industry_custom_name: formData.industryCustomName,
        industry_library_inputs: formData.industryLibraryInputs,
        industry_library_metadata: getIndustryLibraryMetadata(formData.industrySector, formData.industrySubType),
        industry_library_schema: getIndustryLibrarySchema(formData.industrySector, formData.industrySubType),
        project_type: formData.projectType,
        project_commencement_date: formData.projectCommencementDate,
        construction_start_date: formData.constructionStartDate,
        construction_duration_months: formData.constructionDurationMonths,
        construction_end_date: formData.constructionEndDate || formData.operationsStartDate,
        operations_start_date: formData.operationsStartDate,
        operations_duration_years: formData.operationsDurationYears,
        total_capacity: formData.totalCapacity,
        capacity_unit: formData.capacityUnit,
        maximum_plant_availability: formData.maximumPlantAvailability,
        availability_during_tam: formData.availabilityDuringTam,
        commissioning_availability: formData.commissioningAvailability,
        factory_capacity_multiplier: formData.factoryCapacityMultiplier,
        number_of_phases: formData.numberOfPhases ?? 1,
        phase_1_capacity: formData.phase_1_capacity ?? formData.phaseICapacity,
        phase_2_capacity: formData.phase_2_capacity ?? formData.phaseIiCapacity,
        days_in_year: formData.daysInYear ?? 365,
        hours_in_day: formData.hoursInDay ?? 24,
      },
      macro_assumptions: {
        ...buildSectionPayloadFromLibrary(serverLibrary, "macro_assumptions", formData as unknown as Record<string, unknown>),
        reporting_currency: (formData.reportingCurrency || 'USD').split(' ')[0],
        exchange_rate_local_per_usd: formData.exchangeRate,
        base_year: formData.baseYear,
        periodicity: formData.periodicity,
        number_of_years: formData.numberOfYears,
        local_inflation_rate: formData.localInflationRate,
        foreign_inflation_rate: formData.foreignInflationRate,
        discount_rate_wacc: formData.discountRateWacc,
        risk_free_rate: formData.riskFreeRate,
        benchmark_rate_type: formData.benchmarkRateType,
        benchmark_rate_value: formData.benchmarkRateValue,
        terminal_growth_rate: formData.terminalGrowthRate,
        model_tolerance: formData.modelTolerance,
        revenue_opex_escalation_usd: formData.revenueOpexEscalationUsd ?? formData.revenueOpexEscalationRateUsd,
        longterm_target_inflation: formData.longtermTargetInflation ?? formData.longTermTargetInflation,
        contingency_buffer: formData.contingencyBuffer,
        time_series_drivers: Array.isArray((formData as any).timeSeriesDrivers) ? (formData as any).timeSeriesDrivers : [],
      },
      revenue_products: formData.revenueProducts.map(product => ({
        product_order: product.productOrder,
        product_name: product.productName,
        revenue_model_type: product.revenueModelType || 'Volume × Price',
        unit_of_measure: product.unitOfMeasure,
        currency: product.currency || formData.reportingCurrency || 'USD ($)',
        year_1_sales_volume:
          formData.industrySector === "Energy & Power"
          && formData.industrySubType === "Solar"
          && product.unitOfMeasure.toLowerCase().startsWith("mwh")
          && Number(solarP50Yield) > 0
            ? Number(solarP50Yield)
            : product.year1SalesVolume,
        unit_price_year_1: product.unitPriceYear1,
        volume_growth_rate: product.volumeGrowthRate,
        price_escalation_rate: product.priceEscalationRate,
        capacity_factor: product.capacityFactor,
        tariff_rate: product.tariffRate,
        take_or_pay_pct: product.takeOrPayPct,
        tariff_escalation: product.tariffEscalation,
        initial_customers: product.initialCustomers,
        arpu_monthly: product.arpuMonthly,
        customer_growth_rate: product.customerGrowthRate,
        churn_rate: product.churnRate,
        number_of_units: product.numberOfUnits ?? product.number_of_units ?? formData.numberOfUnits,
        rent_per_unit: product.rentPerUnit,
        occupancy_rate: product.occupancyRate,
        lease_escalation: product.leaseEscalation,
        contract_value: product.contractValue,
        contract_duration: product.contractDuration,
        gba_gross_building_area: product.gbaGrossBuildingArea ?? product.gba_gross_building_area ?? formData.gbaGrossBuildingArea,
        lettable_area: product.lettableArea ?? product.lettable_area ?? formData.lettableArea,
        sale_price_per_unit: product.sale_price_per_unit ?? formData.salePricePerUnit,
        receivables_days_dso: product.receivables_days_dso ?? formData.receivablesDaysDso,
        revenue_rampup_months: product.revenue_rampup_months ?? formData.revenueRampUpPeriod,
        seasonal_adjustment_factor: product.seasonal_adjustment_factor ?? formData.seasonalAdjustmentFactor ?? 1.0,
        seasonality_pattern: product.seasonalityPattern ?? product.seasonality_pattern ?? formData.seasonalityPattern ?? "None",
        sales_absorption_period_months: product.sales_absorption_period_months ?? formData.salesAbsorptionPeriod,
        custom_parameters: product.customParameters ?? []
      })),
      operating_expenses: {
        variable_cost_pct_revenue:
          manufacturingRawMaterialPct !== undefined && manufacturingRawMaterialPct !== ""
            ? Number(manufacturingRawMaterialPct)
            : formData.variableCostPctRevenue ?? 0,
        total_headcount: formData.totalHeadcount,
        average_annual_salary: formData.averageAnnualSalary,
        salary_escalation_rate: formData.salaryEscalationRate,
        benefits_payroll_tax_pct: formData.benefitsPayrollTax ?? formData.benefitsPayrollTaxPct,
        power_electricity_cost_annual: formData.powerElectricityCost ?? formData.powerElectricityCostAnnual,
        water_gas_utilities_annual: formData.waterGasUtilities ?? formData.waterGasUtilitiesAnnual,
        utilities_escalation_rate: formData.utilitiesEscalationRate,
        property_management_pct: formData.property_management_pct ?? formData.propertyManagement,
        regular_maintenance_pct_revenue: formData.regularMaintenance ?? formData.regularMaintenancePctRevenue,
        insurance_annual: formData.insuranceAnnual,
        tam_cost: formData.turnAroundMaintenanceTamCost ?? formData.tam_cost,
        tam_frequency_years: formData.tamFrequency ?? formData.tam_frequency,
        marketing_sales_pct_revenue: formData.marketingSales ?? formData.marketingSalesPctRevenue,
        administrative_expenses_annual: formData.administrativeExpenses ?? formData.administrativeExpensesAnnual,
        rent_facilities_annual: formData.rentFacilities ?? formData.rentFacilitiesAnnual,
        technology_software_annual: formData.technologySoftware ?? formData.technologySoftwareAnnual,
        professional_fees_annual: formData.professionalFees ?? formData.professionalFeesAnnual,
        payables_days_dpo: formData.payablesDaysDpo,
        custom_opex_items: formData.customOpexItems ?? [],
        custom_parameters_opex: formData.customParametersOpex ?? [],
        template_opex: Object.entries(formData)
          .filter(([key]) => key.startsWith("templateOpex_"))
          .reduce<Record<string, unknown>>((acc, [key, value]) => {
            acc[key] = value
            return acc
          }, {})
      },
      capital_expenditure: {
        land_cost: formData.landValue ?? formData.landCost,
        construction_building_cost: formData.buildingCivilWorks ?? formData.constructionBuildingCost,
        equipment_machinery_cost: formData.plantMachineryEquipment ?? formData.equipmentMachineryCost,
        ffe_cost: formData.ffeFurnitureFixtures ?? formData.ffeCost,
        vehicles_it_equipment: formData.vehiclesItEquipment,
        project_contingency: formData.projectContingency,
        pre_operating_expenses: formData.preOperatingExpenses,
        initial_working_capital: formData.initialWorkingCapitalAmount,
        carpark_cost: formData.carpark_cost ?? formData.multiStoreyCarParkCost,
        amenities_cost: formData.amenities_cost ?? formData.amenitiesCost,
        apartment_construction_cost: formData.apartment_construction_cost ?? formData.apartmentConstruction,
        hotel_commercial_cost: formData.hotel_commercial_cost ?? formData.hotelCommercialConstruction,
        contingency_pct: formData.contingencyPct ?? formData.contingency,
        professional_fees_pct: formData.professionalFeesPct ?? formData.professionalFees,
        permits_approvals_pct: formData.permitsApprovalsPct ?? formData.permitsApprovals,
        vat_on_construction_pct: formData.vatOnConstructionPct ?? formData.vatOnConstruction,
        capitalize_interest: formData.capitalizeInterestDuringConstruction ?? true,
        construction_loan_interest_rate: formData.constructionLoanInterestRate ?? derivedDebtRate,
        year_1_drawdown_pct: formData.drawdownYear1 ?? 0,
        year_2_drawdown_pct: formData.drawdownYear2 ?? 0,
        year_3_drawdown_pct: formData.drawdownYear3 ?? 0,
        year_4_drawdown_pct: formData.drawdownYear4 ?? 0,
        year_5_drawdown_pct: formData.drawdownYear5 ?? 0,
        construction_drawdown_schedule: constructionDrawdownSchedule,
        replacement_capex_pct_revenue: formData.replacementCapex ?? formData.replacement_capex_pct_revenue ?? 0,
        expansion_capex: formData.expansion_capex ?? formData.expansionCapexIfApplicable ?? 0,
        custom_capex_items: formData.customCapexItems ?? [],
        custom_parameters_capex: formData.customParametersCapex ?? []
      },
      debt_financing: {
        equity_percentage: formData.equityPercentage,
        debt_percentage: formData.debtPercentage,
        offplan_presales_percentage: formData.industrySector === "Real Estate"
          ? formData.preSalesOffPlanPct ?? 0
          : 0,
        interest_rate_type: formData.interestRateType || "Floating",
        base_rate_type: formData.baseRate ?? formData.baseRateType ?? "SOFR",
        base_rate_value: formData.baseRateValue,
        interest_margin_spread: formData.interestMarginSpread,
        loan_tenor_years: formData.loanTenor ?? formData.loanTenorYears ?? 15,
        grace_period_months: formData.gracePeriod ?? formData.gracePeriodMonths ?? 36,
        repayment_type: formData.repaymentType || "Amortizing (Equal Installments)",
        dsra_requirement_months: formData.dsraRequirement ?? formData.dsraRequirementMonths ?? 6,
        dsra_funding_source: formData.dsraFundingSource || "Cash",
        upfront_fees_pct: formData.upfrontFees ?? formData.upfrontFeesPct ?? 2.0,
        commitment_fee_pct: formData.commitmentFee ?? formData.commitmentFeePct ?? 0.5,
        drawdown_linked_to: formData.drawdownLinkedTo || "CAPEX Schedule",
        drawdown_frequency: formData.drawdownFrequency || "Quarterly",
        custom_debt_tranches: formData.customDebtTranches ?? [],
        custom_parameters_debt: formData.customParametersDebt ?? []
      },
      tax_assumptions: {
        corporate_income_tax_rate: formData.corporateIncomeTaxRate,
        tax_holiday_years: formData.taxHolidayPeriod ?? formData.taxHolidayYears ?? 0,
        tax_holiday_rate: (formData as any).taxHolidayRate ?? 0,
        tax_holiday_start_date: (formData as any).taxHolidayStartDate || null,
        tax_holiday_end_date: (formData as any).taxHolidayEndDate || null,
        minimum_tax_rate: formData.minimumTaxRate ?? 0.5,
        vat_sales_tax_rate: formData.vatSalesTaxRate,
        wht_dividends: formData.whtOnDividends ?? formData.whtDividends ?? 10.0,
        wht_interest: formData.whtOnInterest ?? formData.whtInterest ?? 10.0,
        wht_services: formData.whtOnServices ?? formData.whtServices ?? 5.0,
        wht_rent: formData.whtOnRent ?? formData.whtRent ?? 10.0,
        education_tax_pct: formData.educationTax ?? formData.educationTaxPct ?? 2.5,
        tax_loss_carryforward_years: formData.taxLossCarryforwardPeriod ?? formData.taxLossCarryforwardYears ?? 5,
        initial_allowance_pct: formData.initialAllowance ?? formData.initialAllowancePct ?? 25.0,
        annual_allowance_pct: formData.annualAllowance ?? formData.annualAllowancePct ?? 20.0,
        custom_taxes: formData.customTaxes ?? [],
        custom_parameters_tax: formData.customParametersTax ?? []
      },
      working_capital: {
        initial_wc_pct_year1_opex: formData.initialWorkingCapitalPct ?? formData.initialWorkingCapitalPctOfOpex ?? 30.0,
        receivables_days_dso: formData.receivablesDaysDso,
        inventory_days_dio: formData.inventoryDaysDio,
        payables_days_dpo: formData.payablesDaysDpo,
        wc_pct_revenue: formData.workingCapitalAsPctOfRevenue ?? 10.0,
        minimum_cash_balance: formData.minimumCashBalance ?? 1000000,
        wc_funding_source: formData.workingCapitalFunding || "From Equity",
        wc_reserve_account: formData.wcReserveAccount === "Yes",
      },
      depreciation_schedules: (() => {
            const customClasses = (formData as any).customAssetClasses as Array<any> | undefined
            const lifeFor = (explicitField: string, keywords: string[], fallback: number) => {
              const explicit = Number((formData as any)[explicitField])
              if (Number.isFinite(explicit) && explicit > 0) return explicit
              if (Array.isArray(customClasses)) {
                const match = customClasses.find((c) =>
                  keywords.some((kw) => String(c?.name ?? "").toLowerCase().includes(kw)),
                )
                const matchedLife = Number(match?.usefulLife)
                if (Number.isFinite(matchedLife) && matchedLife > 0) return matchedLife
              }
              return fallback
            }
            const landValue = Number(formData.landValue ?? formData.landCost ?? 0)
            const buildingValue = Number(formData.buildingCivilWorks ?? formData.constructionBuildingCost ?? 0)
            const equipmentValue = Number(formData.plantMachineryEquipment ?? formData.equipmentMachineryCost ?? 0)
            const ffeValue = Number(formData.ffeFurnitureFixtures ?? formData.ffeCost ?? 0)
            const vehiclesValue = Number(formData.vehiclesItEquipment ?? 0)
            const hardTotal = landValue + buildingValue + equipmentValue + ffeValue + vehiclesValue
            const pctContingencyValue = hardTotal * Number(formData.contingencyPct ?? 0) / 100
            const contingencyValue = Number(formData.projectContingency ?? 0) + pctContingencyValue
            const preOpValue = Number(formData.preOperatingExpenses ?? 0)

            const schedules: Array<Record<string, unknown>> = [
              {
                asset_category: "land",
                depreciation_method: "straight_line",
                asset_value: landValue,
                useful_life_years: 0,
                residual_value_pct: 100,
              },
              {
                asset_category: "buildings",
                depreciation_method: mappedDefaultDepMethod,
                asset_value: buildingValue,
                useful_life_years: lifeFor("lifeBuildings", ["building", "civil", "structure"], 40),
                residual_value_pct: 10,
              },
              {
                asset_category: "equipment",
                depreciation_method: mappedDefaultDepMethod,
                asset_value: equipmentValue,
                useful_life_years: lifeFor("lifeEquipment", ["equip", "plant", "machin"], 15),
                residual_value_pct: 5,
              },
              {
                asset_category: "ffe",
                depreciation_method: mappedDefaultDepMethod,
                asset_value: ffeValue,
                useful_life_years: lifeFor("lifeFfe", ["ffe", "ff&e", "furniture", "fixture"], 7),
                residual_value_pct: 0,
              },
            ]
            if (vehiclesValue > 0) {
              schedules.push({
                asset_category: "vehicles_it",
                depreciation_method: mappedDefaultDepMethod,
                asset_value: vehiclesValue,
                useful_life_years: lifeFor("lifeVehicles", ["vehicle", "it", "computer"], 5),
                residual_value_pct: 0,
              })
            }
            if (contingencyValue > 0) {
              schedules.push({
                asset_category: "project_contingency",
                depreciation_method: mappedDefaultDepMethod,
                asset_value: contingencyValue,
                useful_life_years: lifeFor("lifeContingency", ["contingency"], 15),
                residual_value_pct: 0,
              })
            }
            if (preOpValue > 0) {
              schedules.push({
                asset_category: "pre_operating",
                depreciation_method: mappedDefaultDepMethod,
                asset_value: preOpValue,
                useful_life_years: lifeFor("lifePreOp", ["pre-op", "preop", "pre operating"], 5),
                residual_value_pct: 0,
              })
            }
            return schedules
          })(),
      custom_parameters_depreciation: formData.customParametersDepreciation ?? [],
      dividend_policy: {
        dividend_payout_ratio_pct: formData.dividendPayoutRatio ?? formData.dividendPayoutRatioPct,
        dividend_payment_frequency: formData.dividendPaymentFrequency || "Annually",
        minimum_cash_before_dividend: formData.minimumCashBeforeDividend ?? 5000000,
        minimum_dscr_for_dividend: formData.minimumDscrForDividend ?? 1.3,
        minimum_llcr_for_dividend: formData.minimumLlcrForDividend ?? 1.5,
        preferred_dividend_rate_pct: formData.preferredDividendRate ?? 0,
        share_buyback_provision: formData.shareBuybackProvision === "Yes",
        dividend_wht_pct: formData.dividendWithholdingTax ?? 10.0,
        dividend_reinvestment_option: formData.dividendReinvestmentOption === "Yes",
      },
      exit_valuation: {
        exit_year: formData.exitYear,
        exit_multiple_ev_ebitda: formData.exitMultipleEvEbitda,
        terminal_growth_rate_pct: formData.terminalGrowthRate ?? formData.terminalGrowthRatePct,
        discount_rate_npv_pct: formData.discountRateWacc ?? formData.discountRateForNpv ?? formData.discountRateNpvPct,
        target_irr_pct: formData.targetIrr ?? formData.targetIrrPct,
        pe_multiple: formData.pEMultiple ?? 12.0,
        price_book_multiple: formData.priceBookMultiple ?? 2.5,
        revenue_multiple: formData.revenueMultiple ?? 1.5,
        asset_sale_value: formData.assetSaleValueIfApplicable ?? 0,
        transaction_costs_pct: formData.transactionCosts ?? 3.0,
        valuation_method: formData.valuationMethod || "DCF (Discounted Cash Flow)",
        target_equity_irr_pct: formData.targetEquityIrr ?? 20.0,
        target_project_irr_pct: formData.targetProjectIrr ?? 15.0,
        payback_period_target_years: formData.paybackPeriodTarget ?? 7,
        minimum_moic: formData.minimumMoic ?? 2.5,
      }
    }
  }

  const CALC_STEPS = [
    "Creating model...",
    "Saving scenario data...",
    "Building Revenue forecast...",
    "Computing Operating Expenses...",
    "Calculating Depreciation...",
    "Structuring Debt & Financing...",
    "Building Income Statement...",
    "Building Cash Flow Statement...",
    "Constructing Balance Sheet...",
    "Calculating Financial Ratios...",
    "Running Valuation models...",
    "Finalizing results...",
  ]

  // Generate Model (#6 — step-by-step progress)
  const handleGenerateModel = async () => {
    if (isLoadingExistingModel || existingModelLoadError) {
      sonnerToast.error("Model is not ready to generate", {
        description: existingModelLoadError ?? "Wait for the saved model inputs to finish loading.",
      })
      return
    }
    if (
      typeof window !== "undefined"
      && new URLSearchParams(window.location.search).has("modelId")
      && !modelId
    ) {
      sonnerToast.error("Saved model is still loading", {
        description: "Wait for the existing model inputs to load before generating.",
      })
      return
    }

    const incomplete = getIncompleteInputCount(formData, serverLibrary)
    if (incomplete.missing.length > 0) {
      setShowInputValidationErrors(true)
      const grouped = incomplete.missing.reduce<Record<string, string[]>>((groups, input) => {
        groups[input.section] = [...(groups[input.section] ?? []), input.label]
        return groups
      }, {})
      const sections = Object.entries(grouped)

      sonnerToast.error("Complete your model inputs", {
        description: (
          <div className="mt-1 max-h-96 space-y-3 overflow-y-auto pr-1 text-left">
            <p className="text-xs text-muted-foreground">
              {incomplete.percentage}% complete · {incomplete.missing.length} item{incomplete.missing.length === 1 ? "" : "s"} need attention before generation.
            </p>
            {sections.map(([section, fields]) => (
              <div key={section}>
                <p className="mb-1 text-xs font-semibold text-foreground">{section}</p>
                <ul className="space-y-1">
                  {fields.map((field, index) => (
                    <li key={`${section}-${field}-${index}`} className="text-xs leading-relaxed text-muted-foreground">
                      {field}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ),
        duration: 12000,
      })
      return
    }

    setShowInputValidationErrors(false)
    if (!Number.isFinite(Number(formData.exchangeRate)) || Number(formData.exchangeRate) <= 0) {
      sonnerToast.error("Exchange rate required", {
        description: "Enter a positive manual rate or fetch one from OANDA before generating the model.",
      })
      return
    }

    setIsGenerating(true)
    setHasCalculationResults(false)
    setCalcStep(0)
    setIsCreatedDialogOpen(false)
    setCreatedModelId(null)
    setGenerationWarnings([])
    let generatedModelId = modelId
    let scenarioInputsSaved = false

    const advanceStep = (step: number) => {
      return new Promise<void>(resolve => {
        setTimeout(() => { setCalcStep(step); resolve() }, 800)
      })
    }

    try {
      let currentModelId = modelId;
      let currentScenarioId = scenarioId;

      // Step 0: Create model if it doesn't exist
      if (!currentModelId) {
        const createModelResponse = await fetch(`${API_BASE_URL}/models/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${getAuthToken()}`
          },
          body: JSON.stringify({
            name: formData.projectName,
            project_type: projectType
          })
        })

        if (!createModelResponse.ok) {
          const errorData = await createModelResponse.json().catch(() => ({}));
          throw new Error(getApiErrorMessage(errorData, "Failed to create model."));
        }

        const modelData = await createModelResponse.json()
        currentModelId = modelData.id
        if (!currentModelId) {
          throw new Error("The model was created, but the server did not return its ID.")
        }
        generatedModelId = currentModelId
        setModelId(currentModelId)

        if (Array.isArray(modelData.scenarios) && modelData.scenarios.length > 0) {
          const selectedScenario = modelData.scenarios.find(
            (scenario: { scenario_type?: string }) => scenario.scenario_type === activeScenario
          ) ?? modelData.scenarios[0]
          currentScenarioId = selectedScenario.id
          setScenarioId(currentScenarioId)
        }
      } else {
        // Update model metadata to ensure the selected industry project type is correctly persisted
        const updateModelResponse = await fetch(`${API_BASE_URL}/models/${currentModelId}/`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${getAuthToken()}`
          },
          body: JSON.stringify({
            name: formData.projectName,
            project_type: projectType
          })
        });
        
        if (!updateModelResponse.ok) {
          const errorData = await updateModelResponse.json().catch(() => ({}))
          throw new Error(getApiErrorMessage(errorData, "Failed to update financial model metadata."))
        }
      }

      await advanceStep(1)

      // Step 1: Save scenario data
      const scenarioData = {
        ...transformToAPIFormat(),
        name: activeScenario === 'base' ? 'Base Case' :
          activeScenario === 'upside' ? 'Upside Case' : 'Downside Case',
        scenario_type: activeScenario,
        model: currentModelId
      }

      const saveUrl = currentScenarioId
        ? `${API_BASE_URL}/scenarios/${currentScenarioId}/`
        : `${API_BASE_URL}/scenarios/`
      const saveResponse = await fetch(
        saveUrl,
        {
          method: currentScenarioId ? 'PATCH' : 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${getAuthToken()}`
          },
          body: JSON.stringify(scenarioData)
        }
      )

      if (!saveResponse.ok) {
        const errorData = await saveResponse.json().catch(() => ({}))
        throw new Error(getApiErrorMessage(errorData, "Failed to save scenario data."))
      }
      scenarioInputsSaved = true
      const savedScenario = await saveResponse.json()
      if (!currentScenarioId) {
        currentScenarioId = savedScenario.id
        if (!currentScenarioId) {
          throw new Error("Scenario inputs were saved, but the server did not return the scenario ID.")
        }
        setScenarioId(currentScenarioId)
      }

      // Animate through calculation steps while API call runs
      await advanceStep(2)
      await advanceStep(3)
      await advanceStep(4)
      await advanceStep(5)
      await advanceStep(6)

      // Step 3: Trigger calculation (the real async work)
      const calcPromise = fetch(
        `${API_BASE_URL}/models/${currentModelId}/calculate/`,
        {
          method: 'POST',
          headers: { 'Authorization': `JWT ${getAuthToken()}` }
        }
      )

      await advanceStep(7)
      await advanceStep(8)
      await advanceStep(9)
      await advanceStep(10)

      const calculateResponse = await calcPromise

      const result = await calculateResponse.json().catch(() => ({}))
      if (!calculateResponse.ok) {
        throw new Error(getApiErrorMessage(result, "Failed to calculate the model."))
      }

      // Keep the generated model accessible even when one or more scenario calculations need attention.
      const failedSteps: string[] = Array.isArray(result?.failed_steps) ? result.failed_steps : []
      const calculationErrors = Object.entries(result?.results ?? {})
        .filter(([, value]) => typeof value === "object" && value !== null && "error" in value)
        .map(([scenarioName, value]) => {
          const error = (value as { error: unknown }).error
          return `${scenarioName}: ${typeof error === "string" ? error : JSON.stringify(error)}`
        })
      if (result?.status === "error" && typeof result.message === "string") {
        calculationErrors.push(result.message)
      }
      await advanceStep(11)
      setCreatedModelId(currentModelId)
      setGenerationWarnings(calculationErrors.length > 0 ? calculationErrors : failedSteps)
      setHasCalculationResults(
        result?.status === "success" && calculationErrors.length === 0 && failedSteps.length === 0,
      )
      setIsCreatedDialogOpen(true)

    } catch (error) {
      console.error('Generation error:', error)
      const errorMessage = error instanceof Error ? error.message : "Failed to generate model"
      if (generatedModelId && scenarioInputsSaved) {
        setCreatedModelId(generatedModelId)
        setGenerationWarnings([errorMessage])
        setIsCreatedDialogOpen(true)
      } else {
        sonnerToast.error("Model generation failed", { description: errorMessage })
      }
    } finally {
      setIsGenerating(false)
      setTimeout(() => setCalcStep(-1), 2000)
    }
  }

  // Save as Template
  const handleSaveAsTemplate = async () => {
    if (!modelId) {
      toast({
        title: "No model to save",
        description: "Please generate a model first before saving as template.",
        variant: "destructive"
      })
      return
    }

    setIsSavingTemplate(true)

    try {
      const formattedProjectType = formData.industrySector.toLowerCase().replace(/ & | /g, "_")

      const response = await fetch(
        `${API_BASE_URL}/models/${modelId}/save_as_template/`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${getAuthToken()}`
          },
          body: JSON.stringify({
            name: `${formData.projectName} Template`,
            description: `Template created from ${formData.projectName}`,
            is_public: false,
            project_type: formattedProjectType
          })
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(getApiErrorMessage(errorData, "Failed to create template."));
      }

      toast({
        title: "✨ Template Successfully Saved",
        description: (
          <div className="flex flex-col gap-1 mt-1">
            <span className="text-sm font-medium">"{formData.projectName} Template"</span>
            <span className="text-xs text-muted-foreground">Ready to be used for your next model.</span>
          </div>
        ) as any,
        className: "bg-gradient-to-br from-green-50 to-green-100 border-green-200 dark:from-green-900/40 dark:to-green-900/20 dark:border-green-800",
        duration: 4000,
      })

    } catch (error: any) {
      console.error('Template save error:', error)
      toast({
        title: "Template Error",
        description: error.message || "Failed to save template.",
        variant: "destructive"
      })
    } finally {
      setIsSavingTemplate(false)
    }
  }

  // Export to Excel
  const handleExportExcel = async () => {
    if (!scenarioId || !hasCalculationResults) {
      toast({
        title: "No calculated model to export",
        description: "Run a successful calculation before exporting this scenario.",
        variant: "destructive"
      })
      return
    }

    setIsExporting(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/scenarios/${scenarioId}/export_excel/`,
        {
          method: 'GET',
          headers: {
            'Authorization': `JWT ${getAuthToken()}`
          }
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(getApiErrorMessage(errorData, "Failed to export to Excel."))
      }

      // Download the file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${formData.projectName}.xlsx`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast({
        title: "📊 Export Successful",
        description: (
          <div className="flex flex-col gap-1 mt-1">
            <span className="text-sm font-medium">{formData.projectName}.xlsx downloaded.</span>
            <span className="text-xs text-blue-700/80 dark:text-blue-300">Your model is ready for Excel.</span>
          </div>
        ) as any,
        className: "bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 dark:from-blue-900/40 dark:to-blue-900/20 dark:border-blue-800",
        duration: 4000,
      })

    } catch (error) {
      console.error('Export error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to export to Excel",
        variant: "destructive"
      })
    } finally {
      setIsExporting(false)
    }
  }

  // Export to PDF
  const handleExportPdf = async () => {
    if (!scenarioId || !hasCalculationResults) {
      toast({
        title: "No calculated model to export",
        description: "Run a successful calculation before exporting this scenario.",
        variant: "destructive"
      })
      return
    }

    setIsExportingPdf(true)

    try {
      const response = await fetch(
        `${API_BASE_URL}/scenarios/${scenarioId}/export_pdf/`,
        {
          method: 'GET',
          headers: {
            'Authorization': `JWT ${getAuthToken()}`
          }
        }
      )

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(getApiErrorMessage(errorData, "Failed to export to PDF."))
      }

      // Download the file
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = `${formData.projectName}.pdf`
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      window.URL.revokeObjectURL(url)

      toast({
        title: "📄 Export Successful",
        description: (
          <div className="flex flex-col gap-1 mt-1">
            <span className="text-sm font-medium">{formData.projectName}.pdf downloaded.</span>
            <span className="text-xs text-red-700/80 dark:text-red-300">Your PDF report is ready.</span>
          </div>
        ) as any,
        className: "bg-gradient-to-br from-red-50 to-red-100 border-red-200 dark:from-red-900/40 dark:to-red-900/20 dark:border-red-800",
        duration: 4000,
      })

    } catch (error) {
      console.error('Export error:', error)
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to export to PDF",
        variant: "destructive"
      })
    } finally {
      setIsExportingPdf(false)
    }
  }

  // Save Draft
  const handleSaveDraft = async () => {
    if (isLoadingExistingModel || existingModelLoadError) {
      toast({
        title: "Model is not ready to save",
        description: existingModelLoadError ?? "Wait for the saved model inputs to finish loading.",
        variant: "destructive",
      })
      return
    }

    if (
      typeof window !== "undefined"
      && new URLSearchParams(window.location.search).has("modelId")
      && !modelId
    ) {
      toast({
        title: "Saved model is still loading",
        description: "Wait for the existing model inputs to load before saving.",
        variant: "destructive",
      })
      return
    }

    setIsSavingDraft(true)

    try {
      let currentModelId = modelId
      let currentScenarioId = scenarioId

      // Create model if doesn't exist
      if (!currentModelId) {
        const createResponse = await fetch(`${API_BASE_URL}/models/`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${getAuthToken()}`
          },
          body: JSON.stringify({
            name: formData.projectName,
            project_type: projectType
          })
        })

        if (!createResponse.ok) {
          const errorData = await createResponse.json().catch(() => ({}));
          throw new Error(getApiErrorMessage(errorData, "Failed to create model."));
        }

        const modelData = await createResponse.json()
        currentModelId = modelData.id
        currentScenarioId = modelData.scenarios?.[0]?.id ?? null
        setModelId(currentModelId)
        setScenarioId(currentScenarioId)
      } else {
        // Ensure the selected industry dropdown value is saved!
        const updateModelResponse = await fetch(`${API_BASE_URL}/models/${currentModelId}/`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `JWT ${getAuthToken()}`
          },
          body: JSON.stringify({
            name: formData.projectName,
            project_type: projectType
          })
        });
        
        if (!updateModelResponse.ok) {
          const errorData = await updateModelResponse.json().catch(() => ({}))
          throw new Error(getApiErrorMessage(errorData, "Failed to update model metadata."))
        }
      }

      // Save scenario data
      if (!currentScenarioId) {
        throw new Error("No scenario is associated with this model yet, so the draft could not be saved.")
      }

      const scenarioData = {
        ...transformToAPIFormat(),
        name: 'Base Case',
        scenario_type: 'base',
        model: currentModelId
      }
      const saveResponse = await fetch(`${API_BASE_URL}/scenarios/${currentScenarioId}/`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `JWT ${getAuthToken()}`
        },
        body: JSON.stringify(scenarioData)
      })
      if (!saveResponse.ok) {
        const errorData = await saveResponse.json().catch(() => ({}))
        throw new Error(getApiErrorMessage(errorData, "Failed to save scenario data."))
      }

      setLastSaved(new Date())
      setHasCalculationResults(false)

      toast({
        title: "💾 Draft Saved",
        description: (
          <div className="flex flex-col gap-1 mt-1">
            <span className="text-sm font-medium">Your work has been securely saved.</span>
            <span className="text-xs text-slate-500">You can safely leave this page.</span>
          </div>
        ) as any,
        className: "bg-gradient-to-br from-slate-50 to-slate-100 border-slate-200 dark:from-slate-900/40 dark:to-slate-900/20 dark:border-slate-800",
        duration: 3000,
      })

    } catch (error: any) {
      console.error('Save draft error:', error)
      toast({
        title: "Error",
        description: error.message || "Failed to save draft. Please check your data.",
        variant: "destructive"
      })
    } finally {
      setIsSavingDraft(false)
    }
  }

  // Auto-save to localStorage every 30 seconds (#9)
  useEffect(() => {
    const draftKey = `plyground_draft_${modelId || 'unsaved'}`
    localStorage.setItem(draftKey, JSON.stringify(formData))
  }, [formData, modelId])

  // Auto-save to backend every 30 seconds if model exists (#9)
  useEffect(() => {
    const autoSave = setInterval(() => {
      if (modelId && scenarioId) {
        handleSaveDraft()
      }
    }, 30000) // 30 seconds
    return () => clearInterval(autoSave)
  }, [modelId, scenarioId, formData])

  const tabs = [
    { id: "project" as TabType, label: "Project Info", icon: Building2 },
    { id: "macro" as TabType, label: "Assumptions", icon: Settings },
    { id: "revenue" as TabType, label: "Revenue", icon: DollarSign },
    { id: "opex" as TabType, label: "Operating Expenses", icon: Users },
    { id: "capex" as TabType, label: "Capital Expenditure", icon: Factory },
    { id: "debt" as TabType, label: "Debt & Financing", icon: CreditCard },
    { id: "tax" as TabType, label: "Tax", icon: Calculator },
    { id: "working-capital" as TabType, label: "Working Capital", icon: Zap },
    { id: "depreciation" as TabType, label: "Depreciation", icon: TrendingDown },
    { id: "dividend" as TabType, label: "Dividend", icon: Percent },
    { id: "valuation" as TabType, label: "Exit & Valuation", icon: TrendingUpDown },
  ]

  const scenarios = [
    { id: "base" as ScenarioType, label: "Base Case", icon: Target },
    { id: "upside" as ScenarioType, label: "Upside", icon: TrendingUp },
    { id: "downside" as ScenarioType, label: "Downside", icon: TrendingDown },
  ]

  const inputValidationIssues = showInputValidationErrors ? getIncompleteInputs(formData, serverLibrary) : []
  const groupedInputValidationIssues = inputValidationIssues.reduce<Record<string, string[]>>((groups, issue) => {
    groups[issue.section] = [...(groups[issue.section] ?? []), issue.label]
    return groups
  }, {})

  return (
    <InputNumberFormatProvider
      locale={formData.numberFormat === "1.234,56" ? "de-DE" : "en-US"}
      decimalPlaces={formData.numberDecimalPlaces}
      currency={formData.reportingCurrency}
      compact
    >
    <div className="flex flex-col overflow-hidden flex-1">
      {/* Header */}
      <header className="border-b border-border bg-card px-4 sm:px-6 lg:px-8 py-4 lg:py-6">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 w-full">
          <div>
            <h1 className="text-lg sm:text-xl lg:text-2xl font-bold text-foreground">Input Model</h1>
          </div>

          <div className="grid w-full grid-cols-2 gap-2 md:flex md:w-auto md:items-center md:gap-3">
            {/* Quick Actions */}
            <Link href="/dashboard/models/upload" className="w-full md:w-auto md:shrink-0">
              <Button variant="outline" size="sm" className="w-full justify-center gap-2 border-dashed hover:border-primary hover:bg-primary/5 transition-all text-xs sm:text-sm h-9">
                <Upload className="w-4 h-4 shrink-0" />
                Import
              </Button>
            </Link>
            <Link href="/dashboard/templates" className="w-full md:w-auto md:shrink-0">
              <Button variant="outline" size="sm" className="w-full justify-center gap-2 hover:border-primary hover:bg-primary/5 transition-all text-xs sm:text-sm h-9">
                <FileText className="w-4 h-4 shrink-0" />
                Templates
              </Button>
            </Link>

            {/* Scenario Selector */}
            <div className="col-span-2 grid grid-cols-3 gap-1.5 md:flex md:items-center md:gap-2 md:shrink-0">
              {scenarios.map((scenario) => {
                const Icon = scenario.icon
                return (
                  <Button
                    key={scenario.id}
                    onClick={() => {
                      if (activeScenario !== scenario.id) {
                        setActiveScenario(scenario.id)
                        toast({
                          title: `Switched to ${scenario.label}`,
                          description: `You are now editing the ${scenario.label} assumptions.`,
                          duration: 2500,
                        })
                      }
                    }}
                    variant={activeScenario === scenario.id ? "default" : "outline"}
                    size="sm"
                    className="min-w-0 gap-1 sm:gap-2 text-[11px] sm:text-sm h-9 px-2 sm:px-3 whitespace-nowrap"
                  >
                    <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                    {scenario.label}
                  </Button>
                )
              })}
            </div>
          </div>
        </div>

        {/* Progress Indicators */}
        <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Completion: {completionPercentage}%</span>
          </div>
          {serverLibrary && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-700 dark:text-emerald-400">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>Server Library v{serverLibrary.version}</span>
            </div>
          )}
          {lastSaved && (
            <div className="flex items-center gap-2 text-xs text-muted-foreground">
              <CheckCircle className="w-3.5 h-3.5 text-green-600" />
              <span>Saved: {lastSaved.toLocaleTimeString()}</span>
            </div>
          )}
        </div>

        {/* Step-by-step calculation progress (#6) */}
        {isGenerating && calcStep >= 0 && (
          <div className="mt-3 overflow-x-auto">
            <div className="flex items-center gap-1 min-w-max">
              {CALC_STEPS.map((step, i) => (
                <div key={i} className="flex items-center gap-1">
                  <div className={`flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-medium transition-all duration-300 ${
                    i < calcStep ? 'bg-green-100 text-green-700' :
                    i === calcStep ? 'bg-primary text-primary-foreground' :
                    'bg-muted text-muted-foreground'
                  }`}>
                    {i < calcStep ? (
                      <CheckCircle className="w-2.5 h-2.5" />
                    ) : i === calcStep ? (
                      <Loader2 className="w-2.5 h-2.5 animate-spin" />
                    ) : null}
                    <span className="hidden sm:inline">{step}</span>
                    <span className="sm:hidden">{i + 1}</span>
                  </div>
                  {i < CALC_STEPS.length - 1 && (
                    <div className={`w-3 h-px ${ i < calcStep ? 'bg-green-400' : 'bg-border' }`} />
                  )}
                </div>
              ))}
            </div>
          </div>
        )}
      </header>

      {/* Tab Navigation */}
      <div id="input-form-tabs" className="border-b border-border bg-card">
        <div className="px-4 sm:px-6 lg:px-8 overflow-x-auto no-scrollbar">
          <div className="flex gap-1 min-w-max pb-1">
            {tabs.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-3 text-xs sm:text-sm font-medium border-b-2 transition-colors whitespace-nowrap ${activeTab === tab.id
                    ? "border-primary text-primary"
                    : "border-transparent text-muted-foreground hover:text-foreground"
                    }`}
                >
                  <Icon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-auto bg-secondary/20">
        <div className="p-5 lg:p-6 max-w-7xl mx-auto w-full space-y-5">
          {/* Detail Mode Toggle */}
          <Card className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Info className="w-5 h-5 text-blue-600" />
                <div>
                  <p className="text-sm font-medium text-foreground">Input Mode</p>
                  <p className="text-xs text-muted-foreground">
                    Switch between simple and detailed inputs
                  </p>
                </div>
              </div>
              <Button
                onClick={() => {
                  const next = inputMode === "essential" ? "expert" : "essential"
                  setInputMode(next)
                  toast({
                    title: next === "expert" ? "Detailed Mode" : "Simple Mode",
                    description: next === "expert"
                      ? "Showing all advanced input fields."
                      : "Showing essential fields only.",
                  })
                }}
                variant="outline"
                size="sm"
                className="gap-2"
              >
                {inputMode !== "essential" ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                {inputMode !== "essential" ? "Simple" : "Detailed"}
              </Button>
            </div>
          </Card>

          {inputValidationIssues.length > 0 && (
            <Alert id="input-validation-summary" variant="destructive" className="items-start">
              <AlertCircle aria-hidden="true" />
              <div className="min-w-0">
                <AlertTitle>
                  {inputValidationIssues.length} required input{inputValidationIssues.length === 1 ? "" : "s"} need attention
                </AlertTitle>
                <AlertDescription>
                  <p>Every missing or invalid required field is listed below. Correct these inputs before generating the model.</p>
                  <div className="mt-3 max-h-[60vh] space-y-4 overflow-y-auto pr-2">
                    {Object.entries(groupedInputValidationIssues).map(([section, issues]) => {
                      const sectionTab = SECTION_TAB_BY_NAME[section]
                      return (
                        <section key={section} className="space-y-1">
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="font-semibold">{section}</h3>
                            {sectionTab && (
                              <button
                                type="button"
                                className="text-xs font-medium underline underline-offset-2"
                                onClick={() => {
                                  setActiveTab(sectionTab)
                                  document.getElementById("input-form-tabs")?.scrollIntoView({
                                    behavior: "smooth",
                                    block: "start",
                                  })
                                }}
                              >
                                Go to section
                              </button>
                            )}
                          </div>
                          <ul className="list-disc space-y-1 pl-5">
                            {issues.map((issue, index) => (
                              <li key={`${section}-${issue}-${index}`}>{issue}</li>
                            ))}
                          </ul>
                        </section>
                      )
                    })}
                  </div>
                </AlertDescription>
              </div>
            </Alert>
          )}

          {/* Form Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "project" && (
                <>
                  <ProjectForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                    onProjectTypeChange={setProjectType}
                    onFetchOandaRate={fetchOandaRate}
                    isFetchingFxRate={isFetchingFxRate}
                    serverSectors={serverLibrary?.sectors}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="project" />
                </>
              )}
              {activeTab === "macro" && (
                <>
                  <MacroForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="macro" />
                </>
              )}
              {activeTab === "revenue" && (
                <>
                  <RevenueForm
                    formData={formData}
                    updateFormData={updateFormData}
                    updateRevenueProduct={updateRevenueProduct}
                    addRevenueProduct={addRevenueProduct}
                    removeRevenueProduct={removeRevenueProduct}
                    inputMode={inputMode}
                    projectType={projectType}
                    industrySector={formData.industrySector}
                    industrySubType={formData.industrySubType}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="revenue" />
                </>
              )}
              {activeTab === "opex" && (
                <>
                  <OpexForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                    projectType={projectType}
                    industrySector={formData.industrySector}
                    industrySubType={formData.industrySubType}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="opex" />
                </>
              )}
              {activeTab === "capex" && (
                <>
                  <CapexForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                    projectType={projectType}
                    industrySector={formData.industrySector}
                    industrySubType={formData.industrySubType}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="capex" />
                </>
              )}
              {activeTab === "debt" && (
                <>
                  <DebtForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="financing" />
                </>
              )}
              {activeTab === "tax" && (
                <>
                  <TaxForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="tax" />
                </>
              )}
              {activeTab === "working-capital" && (
                <>
                  <WorkingCapitalForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                    industrySector={formData.industrySector}
                    industrySubType={formData.industrySubType}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="working-capital" />
                </>
              )}
              {activeTab === "depreciation" && (
                <>
                  <DepreciationForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="depreciation" />
                </>
              )}
              {activeTab === "dividend" && (
                <>
                  <DividendForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="dividend" />
                </>
              )}
              {activeTab === "valuation" && (
                <>
                  <ValuationForm
                    formData={formData}
                    updateFormData={updateFormData}
                    inputMode={inputMode}
                  />
                  <IndustryLibraryFields formData={formData} updateFormData={updateFormData} domain="valuation" />
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Action Buttons */}
          <Card className="p-3 sm:p-5 mb-8 mt-4">
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center w-full">
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3 sm:justify-start">
                <Button
                  variant="outline"
                  className="w-full gap-1.5 text-xs sm:w-auto sm:gap-2 sm:text-sm h-9 sm:flex-none"
                  onClick={handleExportExcel}
                  disabled={isExporting || !scenarioId || !hasCalculationResults}
                >
                  {isExporting ? (
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <Download className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  )}
                  Excel <span className="hidden sm:inline">Export</span>
                </Button>
                <Button
                  variant="outline"
                  className="w-full gap-1.5 text-xs sm:w-auto sm:gap-2 sm:text-sm h-9 sm:flex-none"
                  onClick={handleExportPdf}
                  disabled={isExportingPdf || !scenarioId || !hasCalculationResults}
                >
                  {isExportingPdf ? (
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  )}
                  PDF <span className="hidden sm:inline">Export</span>
                </Button>
                <Button
                  variant="outline"
                  className="w-full gap-1.5 text-xs sm:w-auto sm:gap-2 sm:text-sm h-9 sm:flex-none"
                  onClick={handleSaveAsTemplate}
                  disabled={isSavingTemplate || !modelId}
                >
                  {isSavingTemplate ? (
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <Copy className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  )}
                  Template
                </Button>
              </div>
              <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:flex-wrap sm:gap-3 sm:justify-end sm:mt-0">
                <Button
                  variant="outline"
                  className="w-full gap-1.5 text-xs sm:w-auto sm:gap-2 sm:text-sm h-9 sm:flex-none"
                  onClick={handleSaveDraft}
                  disabled={isSavingDraft || isLoadingExistingModel}
                >
                  {isSavingDraft ? (
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <Save className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  )}
                  Save Draft
                </Button>
                <Button
                  className="w-full gap-1.5 text-xs sm:w-auto sm:gap-2 sm:text-sm h-9 sm:flex-none"
                  onClick={handleGenerateModel}
                  disabled={isGenerating || isLoadingExistingModel}
                >
                  {isGenerating ? (
                    <Loader2 className="w-3.5 h-3.5 sm:w-4 sm:h-4 animate-spin" />
                  ) : (
                    <Play className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                  )}
                  Generate<span className="hidden sm:inline"> Model</span>
                </Button>
              </div>
            </div>
          </Card>
        </div>
      </div>

      <Dialog open={isCreatedDialogOpen} onOpenChange={setIsCreatedDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader className="items-center">
            <div className="mb-1 flex h-11 w-11 items-center justify-center rounded-full bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-300">
              <CheckCircle className="h-6 w-6" aria-hidden="true" />
            </div>
            <DialogTitle className="text-center">
              {generationWarnings.length > 0
                ? "Model created with calculation issues"
                : "Model created successfully"}
            </DialogTitle>
            <DialogDescription className="text-center">
              {generationWarnings.length > 0
                ? `Your model and inputs were saved, but calculation needs attention: ${generationWarnings.join("; ")}. You can still view the model and correct its inputs.`
                : "Your financial model is ready to view."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-col-reverse sm:flex-row">
            <Button asChild disabled={!createdModelId}>
              <Link href={`/dashboard/models/${createdModelId ?? ""}`}>View model</Link>
            </Button>
            <Button
              variant="outline"
              onClick={() => window.location.assign("/dashboard/models/input/advanced")}
            >
              Create another
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
    </InputNumberFormatProvider>
  )
}


// PROJECT INFORMATION FORM
function ProjectForm({
  formData,
  updateFormData,
  inputMode,
  onProjectTypeChange,
  onFetchOandaRate,
  isFetchingFxRate,
  serverSectors,
}: {
  formData: any
  updateFormData: (field: string, value: any) => void
  inputMode: "essential" | "standard" | "expert"
  onProjectTypeChange: (type: "manufacturing" | "real_estate" | "energy" | "oil_gas" | "healthcare" | "technology" | "agriculture" | "infrastructure" | "general") => void
  onFetchOandaRate: () => void
  isFetchingFxRate: boolean
  serverSectors?: Record<string, string[]>
}) {
  const sectorMap = serverSectors && Object.keys(serverSectors).length > 0 ? serverSectors : INDUSTRY_SUB_TYPES
  const sectorOptions = serverSectors && Object.keys(serverSectors).length > 0
    ? Object.keys(serverSectors)
    : ["Manufacturing", "Real Estate", "Energy & Power", "Oil & Gas", "Infrastructure", "Healthcare", "Agriculture", "Mining and Natural Resources", "Technology", "Other"]
  const industryCopy = getIndustryFormCopy(formData?.industrySector || "Other", formData?.industrySubType || "")

  return (
    <Card className="p-6 space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">{formData?.industrySubType || formData?.industrySector} Project Definition</h3>
        <p className="text-sm text-muted-foreground">Define the project scope, jurisdiction, lifecycle and operating basis for this industry and sub-sector.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <InputField
          label="Reporting Currency"
          type="select"
          value={formData?.reportingCurrency}
          options={["USD ($)", "NGN (₦)", "EUR (€)"]}
          tooltip="Currency used for model reporting and financial inputs."
          onChange={(value: string) => {
            updateFormData("reportingCurrency", value)
            updateFormData("fxSource", "Manual")
            if (!formData?.exchangeRate || Number(formData.exchangeRate) <= 0) {
              updateFormData("exchangeRate", value === "USD ($)" ? 1 : "")
            }
          }}
        />
        <InputField
          label="FX Source"
          type="select"
          value={formData?.fxSource || "Manual"}
          options={["Manual", "OANDA"]}
          tooltip="Enter a rate manually or retrieve a current OANDA quote."
          onChange={(value: string) => updateFormData("fxSource", value)}
        />
        {formData?.fxSource === "OANDA" ? (
          <div className="flex items-end gap-3">
            <div className="flex-1">
              <InputField
                label="Exchange Rate (Currency per USD)"
                type="number"
                value={formData?.exchangeRate}
                calculated
                tooltip="OANDA mid-market rate for one US dollar."
              />
            </div>
            <Button type="button" variant="outline" className="mb-0.5 shrink-0 gap-2" onClick={onFetchOandaRate} disabled={isFetchingFxRate}>
              {isFetchingFxRate && <Loader2 className="h-4 w-4 animate-spin" />}
              {isFetchingFxRate ? "Fetching" : "Fetch rate"}
            </Button>
          </div>
        ) : (
          <InputField
            label="Exchange Rate (Currency per USD)"
            type="number"
            value={formData?.exchangeRate}
            tooltip="Manual conversion rate for one US dollar."
            onChange={(value: string) => updateFormData("exchangeRate", Number(value))}
          />
        )}
        <InputField
          label="Project Name"
          type="text"
          name="projectName"
          value={formData?.projectName}
          tooltip="The full legal or operational name of the project."
          onChange={(value) => updateFormData('projectName', value)}
          placeholder="e.g., Eghudu Refinery Project" />

        <InputField label="Project Location" value={formData?.projectLocation} type="text" tooltip="The geographical area where the project is situated." onChange={(value) => updateFormData('projectLocation', value)} placeholder="e.g., Edo State, Nigeria" />
        <InputField
          label="Industry/Sector"
          type="select"
          value={formData?.industrySector}
          tooltip="The primary economic sector the project belongs to."
          options={sectorOptions}
          defaultValue="Manufacturing"
          onChange={(val) => {
            updateFormData('industrySector', val);
            const firstSubType = sectorMap[val]?.[0] ?? "";
            updateFormData('industrySubType', firstSubType);
            const capacityUnits = getIndustryCapacityUnits(val, firstSubType);
            updateFormData('capacityUnit', capacityUnits[0] ?? "units");
            const revenueUnits = getIndustryRevenueUnits(val, firstSubType);
            updateFormData("revenueProducts", (formData.revenueProducts || []).map((product: any) => ({
              ...product,
              unitOfMeasure: revenueUnits.includes(product.unitOfMeasure) ? product.unitOfMeasure : revenueUnits[0],
            })));
            if (val === "Manufacturing") onProjectTypeChange("manufacturing")
            else if (val === "Real Estate") onProjectTypeChange("real_estate")
            else if (val === "Energy & Power") onProjectTypeChange("energy")
            else if (val === "Oil & Gas") onProjectTypeChange("oil_gas")
            else if (val === "Healthcare") onProjectTypeChange("healthcare")
            else if (val === "Technology") onProjectTypeChange("technology")
            else if (val === "Agriculture") onProjectTypeChange("agriculture")
            else if (val === "Infrastructure") onProjectTypeChange("infrastructure")
            else onProjectTypeChange("general")
          }}
        />
        
        {sectorMap[formData?.industrySector || "Manufacturing"] && formData?.industrySector !== "Other" && (
          <InputField
            label="Industry Sub-Type"
            type="select"
            value={formData?.industrySubType}
            options={sectorMap[formData?.industrySector || "Manufacturing"]}
            defaultValue={sectorMap[formData?.industrySector || "Manufacturing"][0]}
            onChange={(val) => {
              updateFormData('industrySubType', val);
              const capacityUnits = getIndustryCapacityUnits(formData.industrySector, val);
              updateFormData('capacityUnit', capacityUnits.includes(formData.capacityUnit) ? formData.capacityUnit : capacityUnits[0]);
              const revenueUnits = getIndustryRevenueUnits(formData.industrySector, val);
              updateFormData("revenueProducts", (formData.revenueProducts || []).map((product: any) => ({
                ...product,
                unitOfMeasure: revenueUnits.includes(product.unitOfMeasure) ? product.unitOfMeasure : revenueUnits[0],
              })));
            }}
          />
        )}
        {formData?.industrySector === "Other" && (
          <InputField
            label="Custom Industry Name"
            type="text"
            value={formData?.industryCustomName}
            tooltip="Specify your industry sector if it's not listed."
            onChange={(val) => updateFormData('industryCustomName', val)}
            placeholder="e.g., Mining, Fintech, etc."
          />
        )}
        <InputField label="Project Type" value={formData?.projectType} type="select" tooltip="Classification of the project development stage (e.g., Greenfield for new builds)." options={["Greenfield", "Brownfield", "Expansion", "Acquisition", "Development"]} onChange={(value) => updateFormData('projectType', value)} defaultValue="Greenfield" />
      </div>

      <div className="pt-6 border-t border-border">
        <h4 className="text-sm font-semibold text-foreground mb-4">
          {`${formData?.industrySubType || formData?.industrySector} ${industryCopy.timelinePhaseLabel} & Operating Timeline`}
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <InputField label="Project Commencement Date" type="date" value={formData?.projectCommencementDate ?? ""} tooltip="The date project planning and administrative activities begin." onChange={(value) => updateFormData('projectCommencementDate', value)} />
          <InputField label={`${industryCopy.timelinePhaseLabel} Start Date`} type="date" value={formData?.constructionStartDate ?? ""} tooltip={`The date ${industryCopy.timelinePhaseLabel.toLowerCase()} activities are expected to start.`} onChange={(value) => updateFormData('constructionStartDate', value)} />
          <InputField label={`${industryCopy.timelinePhaseLabel} Duration`} type="number" value={formData?.constructionDurationMonths ?? ""} onChange={(value) => updateFormData('constructionDurationMonths', value === "" ? "" : Number(value))} suffix="months" tooltip={`Total time allocated for ${industryCopy.timelinePhaseLabel.toLowerCase()}.`} />
          <InputField label={`${industryCopy.timelinePhaseLabel} Completion Date`} type="date" value={formData?.constructionEndDate ?? ""} tooltip={`The calculated date when ${industryCopy.timelinePhaseLabel.toLowerCase()} completes.`} onChange={(value) => updateFormData('constructionEndDate', value)} calculated />
          <InputField label="Operations Start Date" type="date" value={formData?.operationsStartDate ?? ""} tooltip="Date commercial operations begin (defaults to construction completion, must be on or after construction completion)." onChange={(value) => updateFormData('operationsStartDate', value)} />
          <InputField label="Operations Duration" type="number" value={formData?.operationsDurationYears ?? ""} suffix="years" onChange={(value) => updateFormData('operationsDurationYears', value === "" ? "" : Number(value))} tooltip="The total operational life span of the project used for the model." />
        </div>
      </div>

      {inputMode !== "essential" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          className="pt-6 border-t border-border space-y-6"
        >
          <h4 className="text-sm font-semibold text-foreground mb-4">{industryCopy.productionHeading}</h4>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <InputField
              label={industryCopy.capacityLabel}
              type="number"
              value={formData?.totalCapacity ?? ""}
              tooltip={industryCopy.capacityDescription}
              onChange={(value) => updateFormData('totalCapacity', value)}
            />
            <InputField
              label={industryCopy.capacityUnitLabel}
              type="select"
              value={formData?.capacityUnit}
              tooltip="The unit of measurement for your project's output capacity."
              options={getIndustryCapacityUnits(formData?.industrySector || "Other", formData?.industrySubType || "")}
              defaultValue={getIndustryCapacityUnits(formData?.industrySector || "Other", formData?.industrySubType || "")[0]}
              onChange={(value) => updateFormData('capacityUnit', value)}
            />
            <InputField
              label={industryCopy.availabilityLabel}
              type="number"
              suffix="%"
              value={formData?.maximumPlantAvailability ?? ""}
              tooltip={industryCopy.availabilityDescription}
              onChange={(value) => updateFormData('maximumPlantAvailability', value)}
            />
            {["Energy & Power", "Manufacturing", "Oil & Gas"].includes(formData?.industrySector) && (
              <InputField
                label={formData?.industrySector === "Energy & Power" ? "Availability During Major Maintenance Year" : "Availability During Major Maintenance"}
                type="number"
                suffix="%"
                value={formData?.availabilityDuringTam ?? ""}
                tooltip={`Operating availability during scheduled major maintenance or overhaul periods for ${formData?.industrySubType || formData?.industrySector}.`}
                onChange={(value) => updateFormData('availabilityDuringTam', value)}
              />
            )}
            <InputField
              label={industryCopy.commissioningLabel}
              type="number"
              suffix="%"
              value={formData?.commissioningAvailability ?? ""}
              tooltip="Expected availability during the initial ramp-up or commissioning period."
              onChange={(value) => updateFormData('commissioningAvailability', value)}
            />
            {formData?.industrySector === "Manufacturing" && (
              <InputField
                label="Production Capacity Multiplier"
                type="number"
                tooltip="A production-line scaling factor used for manufacturing capacity adjustments."
                value={formData?.factoryCapacityMultiplier ?? ""}
                onChange={(val) => updateFormData('factoryCapacityMultiplier', Number(val))}
              />
            )}
          </div>

          <div className="pt-6 border-t border-border">
            <h4 className="text-sm font-semibold text-foreground mb-4">{industryCopy.productionHeading} — Development Phases</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <InputField label="Number of Phases" type="select" tooltip="Select if the project is built in a single stage or multiple stages." options={["Single Phase", "2 Phases", "3 Phases", "4+ Phases"]} defaultValue="Single Phase"
                value={formData?.numberOfPhases}
                onChange={(val) => updateFormData('numberOfPhases', val)}
              />
              <InputField label="Phase I Capacity" type="number"
                tooltip={`Output capacity specifically for the first ${formData?.industrySubType || formData?.industrySector} development phase.`}
                value={formData?.phaseICapacity ?? ""}
                onChange={(val) => updateFormData('phaseICapacity', Number(val))}
              />
              <InputField label="Phase II Capacity" type="number"
                tooltip="Additional output capacity added during the second phase expansion."
                value={formData?.phaseIiCapacity ?? ""}
                onChange={(val) => updateFormData('phaseIiCapacity', Number(val))}
              />
              <InputField label="Total Capacity (All Phases)" type="number" tooltip="The cumulative capacity once all phases are complete." calculated
                value={formData?.totalCapacityAllPhases ?? ""}
                onChange={(val) => updateFormData('totalCapacityAllPhases', Number(val))}
              />
            </div>
          </div>

          <div className="pt-6 border-t border-border">
            <h4 className="text-sm font-semibold text-foreground mb-4">Time Constraints</h4>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <InputField label="Days in Year" type="number" defaultValue="365" size="sm"
                tooltip="Use 365 days, or 366 for a leap year."
                value={formData?.daysInYear}
                onChange={(val) => updateFormData('daysInYear', Number(val))}
              />
              <InputField label="Hours in Day" type="number" defaultValue="24" size="sm"
                tooltip="Number of hours in a calendar day; maximum 24."
                value={formData?.hoursInDay}
                onChange={(val) => updateFormData('hoursInDay', Number(val))}
              />
              <InputField label="Hours in Year" tooltip="Total hours operating in a standard calendar year." type="number" defaultValue="8760" calculated size="sm"
                value={formData?.hoursInYear}
              />
            </div>
          </div>
        </motion.div>
      )}
    </Card>
  )
}
