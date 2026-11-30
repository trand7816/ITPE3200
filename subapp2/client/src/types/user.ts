export type UserRole = 'Teacher' | 'Student'

// The claims in the JWT token from the API (see AuthAPIController.GenerateJwtToken).
// new JwtSecurityToken(...) keeps the full .NET names for the role and the user id.
export interface TokenPayload {
  sub: string
  email: string
  name?: string
  exp: number
  'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier': string
  // one role gives a string, several roles give an array
  'http://schemas.microsoft.com/ws/2008/06/identity/claims/role'?: string | string[]
}

// The logged-in user as the rest of the app sees it
export interface User {
  id: string
  email: string
  name: string
  role: UserRole | null
}