import { Container, Nav, Navbar } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { AuthSection } from './AuthSection'
import ThemeToggle from './ThemeToggle'

export function NavMenu() {
  const { user } = useAuth()

  return (
    <Navbar expand="lg" className="site-navbar mb-4 border-bottom">
      <Container>
        <Navbar.Brand as={Link} to="/">Group Management</Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            {user?.role === 'Teacher' && (
              <>
                <Nav.Link as={Link} to="/groups">Groups</Nav.Link>
                <Nav.Link as={Link} to="/sessions">Course Sessions</Nav.Link>
                <Nav.Link as={Link} to="/students">Students</Nav.Link>
              </>
            )}
            {user?.role === 'Student' && (
              <Nav.Link as={Link} to="/join">Join session</Nav.Link>
            )}
          </Nav>
           <ThemeToggle />
          <AuthSection />
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}