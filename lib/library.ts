/**
 * Client helper for the server-side parameter library (P3: FE-13, FE-14).
 */
import { API_BASE_URL } from "./api"

export interface LibraryParameter {
  code: string
  section: string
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
