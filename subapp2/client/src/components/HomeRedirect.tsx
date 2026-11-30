import { Navigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import WelcomePage from '../home/WelcomePage'

// Sends the user to the right start page based on the role
// Logged out: the welcome page. Logged in: the right start page based on the role
export function HomeRedirect() {
  const { user } = useAuth()

  if (!user) {
    return <WelcomePage />
  }

  return <Navigate to={user.role === 'Teacher' ? '/teacher' : '/student'} replace />
}