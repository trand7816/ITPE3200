import { createContext, useContext } from 'react'
import type { LoginRequest } from '../types/auth'
import type { User } from '../types/user'

type AuthContextValue = {
  token: string | null
  user: User | null
  login: (credentials: LoginRequest) => Promise<void>
  logout: () => void
}

export const AuthContext = createContext<AuthContextValue | undefined>(
  undefined,
)

export function useAuth() {
  const context = useContext(AuthContext)

  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider')
  }

  return context
}