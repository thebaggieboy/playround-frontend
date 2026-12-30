const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL?.trim()

export const API_BASE_URL = (
  configuredApiUrl ||
  (process.env.NODE_ENV === "production"
    ? "https://playground-backend-1t0f.onrender.com/api"
    : "http://localhost:8000/api")
).replace(/\/+$/, "")

function clearSessionBeforeRedirect() {
  if (typeof document !== "undefined") {
    for (const name of ["user_type", "token", "refresh-token"]) {
      document.cookie = `${name}=; Max-Age=0; path=/`
      document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
    }
  }
  if (typeof window !== "undefined") {
    try {
      localStorage.removeItem("persist:root")
    } catch (_) {
      // Ignore storage errors
    }
  }
}

/**
 * Auth-aware fetch wrapper that attaches JWT authorization, clears stale
 * persisted auth state, and redirects cleanly to /signin on HTTP 401/403
 * (preventing infinite /dashboard <-> /signin redirect loops).
 */
export async function apiFetch(
  pathOrUrl: string,
  options: RequestInit = {},
  token?: string | { access?: string } | null,
): Promise<Response> {
  const url = pathOrUrl.startsWith("http")
    ? pathOrUrl
    : `${API_BASE_URL}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`

  const accessToken =
    typeof token === "string"
      ? token
      : token && typeof token === "object"
      ? token.access || ""
      : ""

  const headers = new Headers(options.headers || {})
  if (accessToken && !headers.has("Authorization")) {
    headers.set("Authorization", `JWT ${accessToken}`)
  }

  const response = await fetch(url, { ...options, headers })

  if (
    (response.status === 401 || response.status === 403) &&
    typeof window !== "undefined" &&
    !window.location.pathname.startsWith("/signin")
  ) {
    clearSessionBeforeRedirect()
    window.location.replace("/signin?session=expired")
  }

  return response
}
