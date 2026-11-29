import { useState, type FormEvent } from 'react'
import { Alert, Button, Container, Form, Spinner } from 'react-bootstrap'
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

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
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
    <Container className="mt-5" style={{ maxWidth: '500px' }}>
      <h1 className="h3 mb-3">Register as a student</h1>
      {message && <Alert variant="danger">{message}</Alert>}

      <Form onSubmit={handleSubmit}>
        <Form.Group className="mb-3" controlId="registerName">
          <Form.Label>Name</Form.Label>
          <Form.Control
            value={form.name}
            onChange={(e) => update('name', e.target.value)}
            required
            pattern="[a-zA-ZæøåÆØÅ. \-]{2,50}"
            title="The name must be letters between 2 and 50 characters."
            isInvalid={!!fieldError(errors, 'name')}
            disabled={isSubmitting}
          />
          <Form.Control.Feedback type="invalid">{fieldError(errors, 'name')}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="registerEmail">
          <Form.Label>Email</Form.Label>
          <Form.Control
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            required
            isInvalid={!!fieldError(errors, 'email')}
            disabled={isSubmitting}
          />
          <Form.Control.Feedback type="invalid">{fieldError(errors, 'email')}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="registerPassword">
          <Form.Label>Password</Form.Label>
          <Form.Control
            type="password"
            value={form.password}
            onChange={(e) => update('password', e.target.value)}
            required
            minLength={6}
            isInvalid={!!fieldError(errors, 'password')}
            disabled={isSubmitting}
          />
          <Form.Text muted>
            At least 6 characters, with an uppercase letter, a lowercase letter, a digit and a symbol.
          </Form.Text>
          <Form.Control.Feedback type="invalid">{fieldError(errors, 'password')}</Form.Control.Feedback>
        </Form.Group>

        <Form.Group className="mb-3" controlId="registerConfirmPassword">
          <Form.Label>Confirm password</Form.Label>
          <Form.Control
            type="password"
            value={form.confirmPassword}
            onChange={(e) => update('confirmPassword', e.target.value)}
            required
            isInvalid={!!fieldError(errors, 'confirmPassword')}
            disabled={isSubmitting}
          />
          <Form.Control.Feedback type="invalid">{fieldError(errors, 'confirmPassword')}</Form.Control.Feedback>
        </Form.Group>

        <Button variant="primary" type="submit" disabled={isSubmitting}>
          {isSubmitting ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Registering...
            </>
          ) : (
            'Register'
          )}
        </Button>
        <Link to="/login" className="ms-3">I already have an account</Link>
      </Form>
    </Container>
  )
}