import { useMutation } from '@tanstack/react-query'
import { useDispatch } from 'react-redux'
import { setUser } from '../features/user/userSlice'
import { setToken } from '@/features/token/tokenSlice'
import { setUserEmail } from '../features/user/userActiveEmail'

const AUTH_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/api\/?$/, '') ||
  'https://playground-backend-1t0f.onrender.com'
).replace(/\/+$/, '')

/**
 * Turn Djoser / DRF / network signup errors into clean, structured messages.
 * Returns { summary: string, details: string[], fieldErrors: { email?: string, password?: string } }
 */
export function parseSignUpError(err) {
  const details = []
  const fieldErrors = {}

  if (!err) {
    return { summary: 'Unable to create your account right now. Please try again.', details, fieldErrors }
  }
  if (typeof err === 'string') {
    return { summary: err, details, fieldErrors }
  }

  const rawMsg = String(err.detail || err.error || err.message || '')
  const normMsg = rawMsg.toLowerCase()
  if (err.isNetworkError || normMsg.includes('failed to fetch') || normMsg.includes('networkerror')) {
    return {
      summary: 'Unable to reach the server. Please check your internet connection and try again.',
      details,
      fieldErrors,
    }
  }

  if (err.email) {
    const emailMsgs = Array.isArray(err.email) ? err.email : [String(err.email)]
    const joined = emailMsgs.join(' ')
    if (joined.toLowerCase().includes('already exists') || joined.toLowerCase().includes('unique')) {
      fieldErrors.email = 'An account with this email already exists. Try signing in instead.'
    } else {
      fieldErrors.email = joined
    }
    details.push(fieldErrors.email)
  }

  if (err.password || err.password1 || err.password2) {
    const pwList = []
    for (const key of ['password', 'password1', 'password2']) {
      if (Array.isArray(err[key])) pwList.push(...err[key].map(String))
      else if (err[key]) pwList.push(String(err[key]))
    }
    const uniquePw = [...new Set(pwList)]
    if (uniquePw.length > 0) {
      fieldErrors.password = uniquePw[0]
      details.push(...uniquePw)
    }
  }

  if (Array.isArray(err.non_field_errors)) {
    details.push(...err.non_field_errors.map(String))
  }

  if (details.length === 0 && rawMsg) {
    details.push(rawMsg)
  }

  const summary =
    fieldErrors.email ||
    (details.length > 0 ? details[0] : 'Could not create your account. Please review your details and try again.')

  return { summary, details, fieldErrors }
}

const useSignUp = (url, successCallback) => {
  const dispatch = useDispatch()
  const targetUrl = url || `${AUTH_BASE_URL}/auth/users/`

  const mutation = useMutation({
    mutationFn: async ({ email, password }) => {
      const normalizedEmail = String(email || '').trim().toLowerCase()
      let res
      try {
        res = await fetch(targetUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail, password }),
          credentials: 'include',
        })
      } catch (networkErr) {
        throw { isNetworkError: true, message: networkErr?.message }
      }

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        throw { ...data, status: res.status }
      }

      // Immediately obtain JWT token for seamless sign-in after signup
      try {
        const tokenRes = await fetch(`${AUTH_BASE_URL}/auth/jwt/create/`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: normalizedEmail, password }),
          credentials: 'include',
        })
        if (tokenRes.ok) {
          const tokenData = await tokenRes.json().catch(() => ({}))
          if (tokenData?.access) {
            dispatch(setToken(tokenData.access))
            dispatch(setUserEmail(normalizedEmail))
            dispatch(setUser([data?.email ? data : { email: normalizedEmail }]))
            return { ...data, autoLoggedIn: true }
          }
        }
      } catch (_) {
        // Account created cleanly; caller can redirect to /signin?user=success
      }

      return { ...data, autoLoggedIn: false }
    },
    onSuccess: (data) => {
      if (successCallback) successCallback(data)
    },
  })

  return mutation
}

export default useSignUp
