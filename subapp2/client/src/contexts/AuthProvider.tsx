import { useMemo, useState, type ReactNode } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { AuthContext } from './AuthContext'
import * as authService from '../services/authService'
import { readStoredToken, TOKEN_KEY, userFromToken } from '../services/authToken'
import type { LoginRequest } from '../types/auth'

// Based on AuthContext in Demo-React-10. The user is calculated from the token with useMemo
// instead of being set in a useEffect, which the ESLint rules in this project do not allow.
export function AuthProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient()

  // The saved token is read once when the app starts
  const [token, setToken] = useState<string | null>(readStoredToken)
  const user = useMemo(() => (token ? userFromToken(token) : null), [token])

  async function login(credentials: LoginRequest) {
    const response = await authService.login(credentials)
    localStorage.setItem(TOKEN_KEY, response.token)
    setToken(response.token)
  }

  function logout() {
    // The API call reads the token before it is removed below, so the logout is logged.
    // The user is logged out even if the call fails.
    authService.logout().catch(() => undefined)

    localStorage.removeItem(TOKEN_KEY)
    setToken(null)

    // Remove cached data, so the next user on this computer never sees it
    queryClient.clear()
  }

  return (
    <AuthContext.Provider value={{ token, user, login, logout }}>
      {children}
    </AuthContext.Provider>
  )
}