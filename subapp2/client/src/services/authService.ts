import type { AuthResponse, LoginRequest, RegisterRequest } from '../types/auth'
import { apiFetch, handleResponse } from './apiClient'

const jsonHeaders = { 'Content-Type': 'application/json' }

export async function login(credentials: LoginRequest): Promise<AuthResponse> {
  const response = await apiFetch('/api/auth/login', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(credentials),
  })

  return handleResponse<AuthResponse>(response)
}

export async function register(user: RegisterRequest): Promise<{ message: string }> {
  const response = await apiFetch('/api/auth/register', {
    method: 'POST',
    headers: jsonHeaders,
    body: JSON.stringify(user),
  })

  return handleResponse<{ message: string }>(response)
}

export async function logout(): Promise<void> {
  const response = await apiFetch('/api/auth/logout', { method: 'POST' })
  await handleResponse<{ message: string }>(response)
}