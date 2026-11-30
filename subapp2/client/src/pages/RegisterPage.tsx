import { useState, type SubmitEvent } from 'react'
import { Alert, Button, Form, Spinner } from 'react-bootstrap'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ApiError, type ValidationErrors } from '../services/apiClient'
import * as authService from '../services/authService'
import type { RegisterRequest } from '../types/auth'

// Finds the server's error for a field. ASP.NET sends "Email", the form uses "email".
function fieldError(errors: ValidationErrors, field: string): string | undefined {
  const key = Object.keys(errors).find((k) => k.toLowerCase() === field.toLowerCase())
  return key ? errors[key].join(' ') : undefined
}

// Registration creates a student account. Teacher accounts are seeded by the API.
export function RegisterPage() {
  const [form, setForm] = useState<RegisterRequest>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  })
  const [errors, setErrors] = useState<ValidationErrors>({})
  const [message, setMessage] = useState<string | null>(null)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  function update(field: keyof RegisterRequest, value: string) {
    setForm((previous) => ({ ...previous, [field]: value }))
  }

  async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
    e.preventDefault()
    setErrors({})
    setMessage(null)

    // Client-side check before anything is sent
    if (form.password !== form.confirmPassword) {
      setErrors({ confirmPassword: ['The passwords do not match.'] })
      return
    }

    setIsSubmitting(true)
    try {
      await authService.register(form)
      // Log the new user in straight away
      await login({ email: form.email, password: form.password })
      navigate('/', { replace: true })
    } catch (err) {
      if (err instanceof ApiError && Object.keys(err.validationErrors).length > 0) {
        setErrors(err.validationErrors)
        // Errors that do not belong to a field have the key ""
        setMessage(err.validationErrors['']?.join(' ') ?? null)
      } else {
        setMessage(err instanceof Error ? err.message : 'Registration failed.')
      }
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="row justify-content-center mt-4">
      <div className="col-md-8 col-lg-6">
        {/* Same card layout as Account/Register.cshtml in Subapp 1 */}
        <div className="card p-4">
          <p className="eyebrow mb-1">Account</p>
          <h1 className="h3 mb-3">Register as a student</h1>
          {message && <Alert variant="danger">{message}</Alert>}

          <Form onSubmit={handleSubmit}>
            {/* Floating labels sit inside the field. They need a placeholder to work. */}
            <Form.Floating className="mb-3">
              <Form.Control
                id="registerName"
                placeholder="name"
                autoComplete="name"
                value={form.name}
                onChange={(e) => update('name', e.target.value)}
                required
                pattern="[a-zA-ZæøåÆØÅ. \-]{2,50}"
                title="The name must be letters between 2 and 50 characters."
                isInvalid={!!fieldError(errors, 'name')}
                disabled={isSubmitting}
              />
              <label htmlFor="registerName">Name</label>
              <Form.Control.Feedback type="invalid">{fieldError(errors, 'name')}</Form.Control.Feedback>
            </Form.Floating>

            <Form.Floating className="mb-3">
              <Form.Control
                id="registerEmail"
                type="email"
                placeholder="name@oslomet.no"
                autoComplete="email"
                value={form.email}
                onChange={(e) => update('email', e.target.value)}
                required
                isInvalid={!!fieldError(errors, 'email')}
                disabled={isSubmitting}
              />
              <label htmlFor="registerEmail">Email</label>
              <Form.Control.Feedback type="invalid">{fieldError(errors, 'email')}</Form.Control.Feedback>
            </Form.Floating>

            {/* The help text sits below the floating field, so it does not cover the label */}
            <div className="mb-3">
              <Form.Floating>
                <Form.Control
                  id="registerPassword"
                  type="password"
                  placeholder="password"
                  autoComplete="new-password"
                  value={form.password}
                  onChange={(e) => update('password', e.target.value)}
                  required
                  minLength={6}
                  isInvalid={!!fieldError(errors, 'password')}
                  disabled={isSubmitting}
                />
                <label htmlFor="registerPassword">Password</label>
                <Form.Control.Feedback type="invalid">{fieldError(errors, 'password')}</Form.Control.Feedback>
              </Form.Floating>
              <Form.Text muted>
                At least 6 characters, with an uppercase letter, a lowercase letter, a digit and a symbol.
              </Form.Text>
            </div>

            <Form.Floating className="mb-3">
              <Form.Control
                id="registerConfirmPassword"
                type="password"
                placeholder="password"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={(e) => update('confirmPassword', e.target.value)}
                required
                isInvalid={!!fieldError(errors, 'confirmPassword')}
                disabled={isSubmitting}
              />
              <label htmlFor="registerConfirmPassword">Confirm password</label>
              <Form.Control.Feedback type="invalid">{fieldError(errors, 'confirmPassword')}</Form.Control.Feedback>
            </Form.Floating>

            <Button variant="primary" type="submit" className="w-100 py-3 fs-5" disabled={isSubmitting}>
              {isSubmitting ? (
                <>
                  <Spinner animation="border" size="sm" className="me-2" />
                  Registering...
                </>
              ) : (
                'Register'
              )}
            </Button>
          </Form>

          <p className="mt-3 mb-0 text-center">
            <Link to="/login" className="btn">Already have an account? Log in</Link>
          </p>
        </div>
      </div>
    </div>
  )
}