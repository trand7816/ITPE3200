import { Link } from 'react-router-dom'
import { EmptyState } from '../components/EmptyState'

// Shown for an address that does not match any route, instead of a bare heading
export function NotFoundPage() {
  return (
    <div className="py-4">
      <h1>Page not found</h1>
      <EmptyState message="The page you are looking for does not exist.">
        <Link to="/" className="btn btn-primary btn-sm">Go to the start page</Link>
      </EmptyState>
    </div>
  )
}