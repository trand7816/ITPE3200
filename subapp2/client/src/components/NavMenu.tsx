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
        <Navbar.Brand as={Link} to="/" className="d-flex align-items-center gap-2">
          <img src="/groupify-logo.svg" alt="" width="28" height="28" />
          Groupify
        </Navbar.Brand>
        <Navbar.Toggle aria-controls="main-nav" />
        <Navbar.Collapse id="main-nav">
          <Nav className="me-auto">
            {/* Only shows the links each role can use, like _Layout.cshtml in Subapp 1.
                The API checks the roles, so hiding links is not the only protection. */}
            {user?.role === 'Teacher' && (
              <>
                <Nav.Link as={Link} to="/sessions">Course Sessions</Nav.Link>
                <Nav.Link as={Link} to="/groups">Groups</Nav.Link>
                <Nav.Link as={Link} to="/students">Students</Nav.Link>
              </>
            )}
            {user?.role === 'Student' && (
              <Nav.Link as={Link} to="/join">Join Session</Nav.Link>
            )}
          </Nav>
          <ThemeToggle />
          <AuthSection />
        </Navbar.Collapse>
      </Container>
    </Navbar>
  )
}