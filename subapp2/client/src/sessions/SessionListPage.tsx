import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import * as SessionService from '../services/sessionService'
import type { Session } from '../types/session'
import { Alert, Button, ButtonGroup, Spinner } from 'react-bootstrap'
import SessionTable from './SessionTable'
import SessionGrid from './SessionGrid'

// Lists all course sessions
// Data is fetched through the service layer, as in Demo-React-8.
export default function SessionListPage() {
    const [showTable, setShowTable] = useState<boolean>(true)
    const { data: sessions = [], isLoading, error } = useQuery<Session[], Error>({
        queryKey: ['sessions'],
        queryFn: SessionService.getSessions,
    })
    return (
        <div className="col-xl-11 mx-auto py-4">
            <header className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <p className="eyebrow mb-1">Overview</p>
                    <h1 className="h3 mb-2">Course sessions</h1>
                    <p className="mb-2">All your sessions in one place</p>
                    <span className="stat-pill">
                        {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
                    </span>
                </div>
                <ButtonGroup aria-label="Choose view">
                    <Button variant="outline-secondary" active={showTable}
                        onClick={() => setShowTable(true)} aria-label="Table view" title="Table view">
                        <i className="bi bi-list-ul" aria-hidden="true"></i>
                    </Button>
                    <Button variant="outline-secondary" active={!showTable}
                        onClick={() => setShowTable(false)} aria-label="Grid view" title="Grid view">
                        <i className="bi bi-grid" aria-hidden="true"></i>
                    </Button>
                </ButtonGroup>
            </header>

            {/* Conditional rendering (Demo-React-4): show loading, error, empty, table or grid */}
            {isLoading && (
                /* TODO: replace with the shared loading/error/empty components from task 22 */
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Loading sessions...</span>
                </Spinner>)}
            {error && <Alert variant="danger">{error.message}</Alert>}
            {!isLoading && !error && sessions.length === 0 && (
                <p>No course sessions have been created yet.</p>
            )}
            {sessions.length > 0 && (showTable
                ? <SessionTable sessions={sessions} />
                : <SessionGrid sessions={sessions} />)}
        </div>
    )
}