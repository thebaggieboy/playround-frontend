import { useMutation } from '@tanstack/react-query'
import { useDispatch } from 'react-redux'
import { setToken } from '../features/token/tokenSlice'
import { setUser } from '../features/user/userSlice'
import { setUserEmail } from '../features/user/userActiveEmail'

const AUTH_BASE_URL = (
  process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/api\/?$/, '') ||
  'https://playground-backend-1t0f.onrender.com'
).replace(/\/+$/, '')

/**
 * Turn backend JWT / DRF / network errors into clear, user-friendly login messages.
 */
export function parseLoginError(err) {
  if (!err) return 'Unable to sign in right now. Please try again.'
  if (typeof err === 'string') return err

  const status = err.status
  const rawDetail =
    err.detail ||
    err.error ||
    err.message ||
    (Array.isArray(err.non_field_errors) ? err.non_field_errors[0] : '') ||
    ''
  const normalized = String(rawDetail).toLowerCase()

  if (
    err.isNetworkError ||
    normalized.includes('failed to fetch') ||
    normalized.includes('networkerror')
  ) {
    return 'Unable to reach the server. Please check your internet connection and try again.'
  }

  if (
    status === 404 ||
    normalized.includes('not found') && normalized.includes('user') ||
    normalized.includes('does not exist') ||
    normalized.includes('no user')
  ) {
    return 'No account found with that email address. Please check the email or sign up.'
  }

  if (
    normalized.includes('not active') ||
    normalized.includes('inactive') ||
    normalized.includes('disabled')
  ) {
    return 'Your account is not active yet. Please verify your email or contact support.'
  }

  if (
    status === 401 ||
    normalized.includes('no active account found') ||
    normalized.includes('invalid credentials') ||
    normalized.includes('incorrect') ||
    normalized.includes('unable to log in')
  ) {
    return 'Incorrect email or password. Please double-check your credentials and try again.'
  }

  if (err.email) {
    return Array.isArray(err.email) ? err.email[0] : String(err.email)
  }
  if (err.password) {
    return Array.isArray(err.password) ? err.password[0] : String(err.password)
  }

  if (rawDetail) return String(rawDetail)
  return 'Incorrect email or password. Please try again.'
}

const useLogin = (url, successCallback) => {
  const dispatch = useDispatch()
  const targetUrl = url || `${AUTH_BASE_URL}/auth/jwt/create/`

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
        const error = { isNetworkError: true, message: networkErr?.message }
        throw error
      }

      const data = await res.json().catch(() => ({}))

      if (!res.ok) {
        // Optional best-effort user-existence check so we can show a tailored message
        if (res.status === 401 && normalizedEmail) {
          try {
            const checkRes = await fetch(`${AUTH_BASE_URL}/api/users/`, {
              method: 'GET',
              headers: { 'Content-Type': 'application/json' },
            })
            if (checkRes.ok) {
              const checkData = await checkRes.json().catch(() => ({}))
              const list = Array.isArray(checkData?.results)
                ? checkData.results
                : Array.isArray(checkData)
                ? checkData
                : null
              if (
                list &&
                !list.some((u) => String(u?.email || '').toLowerCase() === normalizedEmail)
              ) {
                throw {
                  status: 404,
                  detail: 'No account found with that email address.',
                }
              }
            }
          } catch (checkErr) {
            if (checkErr?.status === 404) throw checkErr
            // Fall through to standard 401 credential error if user lookup is restricted
          }
        }

        throw { ...data, status: res.status }
      }

      if (data?.access) {
        dispatch(setToken(data.access))
        dispatch(setUserEmail(normalizedEmail))
      }

      // Fetch user profile best-effort without blocking login if endpoint is restricted
      try {
        const res2 = await fetch(`${AUTH_BASE_URL}/api/users/`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            ...(data?.access ? { Authorization: `JWT ${data.access}` } : {}),
          },
        })
        if (res2.ok) {
          const data2 = await res2.json().catch(() => ({}))
          const results = Array.isArray(data2?.results) ? data2.results : []
          const filteredUsers = results.filter(
            (u) => String(u?.email || '').toLowerCase() === normalizedEmail
          )
          dispatch(setUser(filteredUsers.length > 0 ? filteredUsers : [{ email: normalizedEmail }]))
        } else {
          dispatch(setUser([{ email: normalizedEmail }]))
        }
      } catch (_) {
        dispatch(setUser([{ email: normalizedEmail }]))
      }

      return data
    },
    onSuccess: (data) => {
      if (successCallback) successCallback(data)
    },
  })

  return mutation
}

export default useLogin
