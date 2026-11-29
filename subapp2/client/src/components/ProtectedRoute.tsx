import { Alert, Container } from 'react-bootstrap'
import { Navigate, Outlet, useLocation } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import type { UserRole } from '../types/user'

// Protects a group of routes. Without login: sent to the login page.
// With the wrong role: a message instead of the page (the API also returns 403).
export function ProtectedRoute({ role }: { role?: UserRole }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />
  }

  if (role && user.role !== role) {
    return (
      <Container className="mt-4">
        <Alert variant="warning">You do not have access to this page.</Alert>
      </Container>
    )
  }

  return <Outlet />
}