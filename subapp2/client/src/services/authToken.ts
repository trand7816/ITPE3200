import { jwtDecode } from 'jwt-decode'
import type { TokenPayload, User, UserRole } from '../types/user'

// apiClient.ts reads the token from localStorage with the same key
export const TOKEN_KEY = 'token'

// The full claim names .NET uses for ClaimTypes.NameIdentifier and ClaimTypes.Role
const ID_CLAIM = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier'
const ROLE_CLAIM = 'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'

function toRole(role: string | string[] | undefined): UserRole | null {
  const roles = Array.isArray(role) ? role : role ? [role] : []

  if (roles.includes('Teacher')) return 'Teacher'
  if (roles.includes('Student')) return 'Student'
  return null
}

// Decodes the token from the API. Returns null if the token is invalid or expired.
export function userFromToken(token: string): User | null {
  try {
    const payload = jwtDecode<TokenPayload>(token)

    if (payload.exp * 1000 <= Date.now()) {
      return null
    }

    return { id: payload[ID_CLAIM], email: payload.email, name: payload.name ?? payload.email, role: toRole(payload[ROLE_CLAIM]) }
  } catch {
    return null
  }
}

// Reads the saved token when the app starts. An expired or invalid token is removed.
export function readStoredToken(): string | null {
  const token = localStorage.getItem(TOKEN_KEY)

  if (token && userFromToken(token)) {
    return token
  }

  localStorage.removeItem(TOKEN_KEY)
  return null
}