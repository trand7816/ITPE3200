import { Button, Nav, Navbar } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Right side of the navbar: login and register, or the logged-in user and logout (as in Demo-React-10)
export function AuthSection() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/login')
  }

  return (
    <Nav className="align-items-lg-center">
      {user ? (
        <>
          <Navbar.Text className="me-3">
            {user.email} ({user.role ?? 'no role'})
          </Navbar.Text>
          <Button variant="outline-secondary" size="sm" onClick={handleLogout}>
            Log out
          </Button>
        </>
      ) : (
        <>
          <Nav.Link as={Link} to="/login">Log in</Nav.Link>
          <Nav.Link as={Link} to="/register">Register</Nav.Link>
        </>
      )}
    </Nav>
  )
}