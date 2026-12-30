import { setToken } from "../features/token/tokenSlice"
import { setUser } from "../features/user/userSlice"
import { setUserEmail } from "../features/user/userActiveEmail"

const AUTH_COOKIES = ["user_type", "token", "refresh-token"]

export function clearAuthCookies() {
  if (typeof document === "undefined") return
  for (const name of AUTH_COOKIES) {
    document.cookie = `${name}=; Max-Age=0; path=/`
    document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/`
  }
}

export function clearPersistedAuthState() {
  if (typeof window === "undefined") return
  try {
    localStorage.removeItem("persist:root")
  } catch (_) {
    // Ignore storage access errors in restricted browser contexts
  }
}

/**
 * Clean, deterministic client logout that prevents /dashboard <-> /signin
 * redirect loops caused by stale Redux Persist state or lingering cookies.
 */
export default function logoutUser(dispatch, redirectTo = "/signin") {
  clearAuthCookies()
  clearPersistedAuthState()
  if (typeof dispatch === "function") {
    dispatch(setToken(null))
    dispatch(setUser(null))
    dispatch(setUserEmail(null))
  }
  if (typeof window !== "undefined") {
    window.location.replace(redirectTo)
  }
}
