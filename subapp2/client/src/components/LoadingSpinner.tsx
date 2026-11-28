import { Spinner } from 'react-bootstrap'

// Shown while data is loading (isLoading from useQuery, as in Demo-React-4 and -8)
export function LoadingSpinner({ text = 'Loading...' }: { text?: string }) {
  return (
    <div className="d-flex align-items-center gap-2 my-4" role="status">
      <Spinner animation="border" size="sm" />
      <span>{text}</span>
    </div>
  )
}