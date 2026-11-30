import { useState, type SubmitEvent } from 'react'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'

// Login form, based on LoginPage in Demo-React-10 (email instead of username)
export function LoginPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setError(null)
    setIsSubmitting(true)

    try {
      await login({ email, password })
      // HomeRedirect on "/" sends the user to the start page for their role
      navigate('/', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="row justify-content-center mt-4">
      <div className="col-md-8 col-lg-6">
        {/* Same card layout as Account/Login.cshtml in Subapp 1 */}
        <div className="card p-4">
          <p className="eyebrow mb-1">Account</p>
          <h1 className="h3 mb-3">Log in</h1>
          {error && <Alert variant="danger">{error}</Alert>}

          <Form onSubmit={handleSubmit}>
            {/* Floating labels sit inside the field. They need a placeholder to work. */}
            <Form.Floating className="mb-3">
              <Form.Control
                id="loginEmail"
                type="email"
                placeholder="name@oslomet.no"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                disabled={isSubmitting}
                required
              />
              <label htmlFor="loginEmail">Email</label>
            </Form.Floating>

            <Form.Floating className="mb-3">
              <Form.Control
                id="loginPassword"
                type="password"
                placeholder="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={isSubmitting}
                required
              />
              <label htmlFor="loginPassword">Password</label>
            </Form.Floating>

            <Button variant="primary" type="submit" className="w-100 py-3 fs-5" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Logging in...
                </>
              ) : (
                'Log in'
              )}
            </Button>
          </Form>

          <p className="mt-3 mb-0 text-center">
            <Link to="/register" className="btn">Don't have an account? Sign up now</Link>
          </p>
        </div>
      </div>
    </div>
  )
}