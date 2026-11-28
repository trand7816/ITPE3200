import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Sends the user to the right start page based on the role
export function HomeRedirect() {
  const { user } = useAuth()

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <Navigate to={user.role === 'Teacher' ? '/groups' : '/join'} replace />
}