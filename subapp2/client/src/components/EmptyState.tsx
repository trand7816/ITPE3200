import type { ReactNode } from 'react'
import { Alert } from 'react-bootstrap'

// Shown when a list is empty, for example when a search gives no results.
// children can be a button or a link, for example "Create the first session".
export function EmptyState({ message, children }: { message: string; children?: ReactNode }) {
  return (
    <Alert variant="info" className="my-4">
      <p className={children ? 'mb-2' : 'mb-0'}>{message}</p>
      {children}
    </Alert>
  )
}