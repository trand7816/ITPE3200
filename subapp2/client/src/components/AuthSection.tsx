import { Nav, Navbar } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Right side of the navbar: login and register, or the logged-in user and logout (as in Demo-React-10)
export function AuthSection() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  function handleLogout() {
    logout()
    navigate('/')
  }

  return (
    <Nav className="align-items-lg-center">
      {user ? (
        <>
          <Navbar.Text className="me-3"> Hello {user.name}! </Navbar.Text>
          <Nav.Link as="button" onClick={handleLogout} className="btn btn-link border-0 text-start">
            Logout
          </Nav.Link>
        </>
      ) : (
        <>
          <Nav.Link as={Link} to="/register">Register</Nav.Link>
          <Nav.Link as={Link} to="/login">Log in</Nav.Link>
        </>
      )}
    </Nav>
  )
}