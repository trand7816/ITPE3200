import type { ReactNode } from 'react'
import { Alert, Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import { ErrorAlert } from './ErrorAlert'

interface DeleteConfirmCardProps {
    title: string
    question: string
    warning?: string
    isPending: boolean
    error: unknown
    onConfirm: () => void
    children: ReactNode
    confirmText?: string
    pendingText?: string
}

// Shared card for the delete pages and the leave page, with the same layout as in Subapp 1:
// a red header and button for the action that cannot be undone, a yellow box with the consequences, and Cancel.
export default function DeleteConfirmCard({ title, question, warning, isPending, error, onConfirm, children,
    confirmText = 'Delete', pendingText = 'Deleting...'
}: DeleteConfirmCardProps) {
    const navigate = useNavigate()

    return (
        <div className="card border-danger">
            <div className="card-header bg-danger">
                <h1 className="h4 mb-0 text-white">{title}</h1>
            </div>
            <div className="card-body p-4">
                <p className="lead">{question}</p>
                {children}
                {warning && <Alert variant="warning">{warning}</Alert>}
                {error != null && <ErrorAlert error={error} />}
                <div className="d-flex gap-2">
                    <Button variant="danger" onClick={onConfirm} disabled={isPending}>
                        {isPending ? pendingText : confirmText}
                    </Button>
                    {/* Cancel goes back to the page the user came from, like BackLink */}
                    <Button variant="secondary" onClick={() => navigate(-1)} disabled={isPending}>
                        Cancel
                    </Button>
                </div>
            </div>
        </div>
    )
}