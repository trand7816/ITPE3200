import { Alert, Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { ApiError } from '../services/apiClient'

type ErrorAlertProps = {
  error: unknown
  onRetry?: () => void
}

// Shows an error from the API in a way the user understands.
// 401: the token has expired, so the user must log in again.
// 403: the user is logged in, but has the wrong role.
// Other errors: the message from handleResponse in apiClient.ts.
export function ErrorAlert({ error, onRetry }: ErrorAlertProps) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  const status = error instanceof ApiError ? error.status : undefined
  const message = error instanceof Error ? error.message : 'Something went wrong.'

  function handleLoginAgain() {
    logout()
    navigate('/login')
  }

  if (status === 401) {
    return (
      <Alert variant="warning" className="my-4">
        <p className="mb-2">Your session has expired. Please log in again.</p>
        <Button variant="outline-dark" size="sm" onClick={handleLoginAgain}>
          Log in again
        </Button>
      </Alert>
    )
  }

  if (status === 403) {
    return (
      <Alert variant="warning" className="my-4">
        You do not have access to this.
      </Alert>
    )
  }

  return (
    <Alert variant="danger" className="my-4">
      <p className={onRetry ? 'mb-2' : 'mb-0'}>{message}</p>
      {onRetry && (
        <Button variant="outline-danger" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </Alert>
  )
}