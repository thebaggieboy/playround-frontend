/**
 * Client helper for the server-side parameter library (P3: FE-13, FE-14).
 * Provides canonical sectors, dynamic required-field lookup, and schema-driven
 * form <-> API mapping helpers so the server library is the single source of truth.
 */
import { API_BASE_URL } from "./api"

export interface LibraryParameter {
  code: string
  section: string
  form_field?: string
  api_field: string
  label: string
  type: string
  unit?: string
  min?: number
  max?: number
  required: boolean
}

export interface ParameterLibraryResponse {
  version: string
  sectors: Record<string, string[]>
  parameters: LibraryParameter[]
  required_by_sector: Record<string, string[]>
}

export async function fetchParameterLibrary(token?: string): Promise<ParameterLibraryResponse> {
  const headers: Record<string, string> = {}
  if (token) headers.Authorization = `JWT ${token}`
  const res = await fetch(`${API_BASE_URL}/library/`, { headers })
  if (!res.ok) {
    throw new Error(`Failed to load parameter library (${res.status})`)
  }
  return res.json()
}

/**
 * Resolve required form fields for the active sector directly from the server library.
 */
export function getRequiredFormFieldsFromLibrary(
  library: ParameterLibraryResponse | null,
  sector: string,
): Array<{ section: string; formField: string; apiField: string; label: string }> {
  if (!library) return []
  const requiredCodes = new Set(library.required_by_sector?.[sector] ?? [])
  return library.parameters
    .filter((p) => (p.required || requiredCodes.has(p.code)) && Boolean(p.form_field))
    .map((p) => ({
      section: p.section,
      formField: p.form_field as string,
      apiField: p.api_field,
      label: p.label,
    }))
}

/**
 * Hydrate form state from an API scenario record using the server library's
 * canonical api_field -> form_field definitions (FE-13).
 */
export function hydrateScenarioFromLibrary(
  library: ParameterLibraryResponse | null,
  scenario: Record<string, unknown>,
): Record<string, unknown> {
  if (!library) return {}
  const hydrated: Record<string, unknown> = {}
  for (const param of library.parameters) {
    if (!param.form_field) continue
    const sectionData = scenario[param.section]
    if (!sectionData || typeof sectionData !== "object" || Array.isArray(sectionData)) continue
    const rawValue = (sectionData as Record<string, unknown>)[param.api_field]
    if (rawValue === null || rawValue === undefined) continue
    if (typeof rawValue === "string" && rawValue.trim() === "") continue
    const numericValue = typeof rawValue === "string" ? Number(rawValue) : rawValue
    hydrated[param.form_field] =
      typeof rawValue === "string" && Number.isFinite(numericValue) ? numericValue : rawValue
  }
  return hydrated
}

/**
 * Build a section payload object directly from the server library's
 * form_field -> api_field mapping (FE-13).
 */
export function buildSectionPayloadFromLibrary(
  library: ParameterLibraryResponse | null,
  section: string,
  formData: Record<string, unknown>,
): Record<string, unknown> {
  if (!library) return {}
  const payload: Record<string, unknown> = {}
  for (const param of library.parameters) {
    if (param.section !== section || !param.form_field) continue
    const val = formData[param.form_field]
    if (val !== undefined) {
      payload[param.api_field] = val
    }
  }
  return payload
}
