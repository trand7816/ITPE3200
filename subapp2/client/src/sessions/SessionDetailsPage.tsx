import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Button } from 'react-bootstrap'
import * as SessionService from '../services/sessionService'
import type { SessionDetails } from '../types/session'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import { EmptyState } from '../components/EmptyState'
import BackLink from '../components/BackLink'
import SessionGroupsTable from './SessionGroupsTable'
import JoinCodeModal from '../components/JoinCodeModal'

// Shows one course session with its groups and members.
// The id is read from the URL with useParams, as in ItemUpdatePage (Demo-React-7).
export default function SessionDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const sessionId = Number(id)
    const [showCode, setShowCode] = useState<boolean>(false)

    const { data: session, isLoading, error, refetch } = useQuery<SessionDetails, Error>({
        queryKey: ['sessions', sessionId],
        queryFn: () => SessionService.getSession(sessionId),
        enabled: !!id,
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <BackLink />
                {isLoading && <LoadingSpinner text="Loading session..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {session && (
                    <>
                        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
                            <div>
                                <p className="eyebrow mb-1">Details</p>
                                <h1 className="h3 mb-1">{session.name}</h1>
                            </div>
                            <div className="d-flex gap-1 flex-shrink-0">
                                {/* TODO: edit page (task 18) and delete (task 19) */}
                                <Link to={`/sessions/${session.id}/edit`} className="btn btn-sm btn-outline-secondary"
                                    aria-label={`Edit ${session.name}`} title="Edit session">
                                    <i className="bi bi-pencil" aria-hidden="true"></i>
                                </Link>
                                <Link to={`/sessions/${session.id}/delete`} className="btn btn-sm btn-outline-danger"
                                    aria-label={`Delete ${session.name}`} title="Delete session">
                                    <i className="bi bi-trash3" aria-hidden="true"></i>
                                </Link>
                            </div>
                        </header>

                        {/* Session information as a definition list */}
                        <dl className="row g-0 mb-4 detail-list">
                            <dt className="col-5 col-sm-4 eyebrow">Join code</dt>
                            <dd className="col-7 col-sm-8">
                                <div className="d-flex align-items-center gap-2">
                                    <span>{session.joinCode}</span>
                                    {/* Opens the join code in full screen */}
                                    <Button variant="outline-secondary" onClick={() => setShowCode(true)}
                                        aria-label="Show join code in full screen" title="Show join code">
                                        <i className="bi bi-fullscreen" aria-hidden="true"></i>
                                    </Button>
                                </div>
                            </dd>

                            <dt className="col-5 col-sm-4 eyebrow">Groups</dt>
                            <dd className="col-7 col-sm-8">
                                {session.maxGroups > 0
                                    ? `${session.groups.length} / ${session.maxGroups}`
                                    : session.groups.length}
                            </dd>

                            <dt className="col-5 col-sm-4 eyebrow">Random assignment</dt>
                            <dd className="col-7 col-sm-8">{session.randomAssignment ? 'Yes' : 'No'}</dd>
                        </dl>

                        {/* Groups with members dropdown */}
                        {session.groups.length === 0
                            ? <EmptyState message="No groups have been created in this session yet." />
                            : <SessionGroupsTable groups={session.groups} />}

                        <JoinCodeModal show={showCode}
                            onHide={() => setShowCode(false)}
                            sessionName={session.name}
                            joinCode={session.joinCode}
                        />
                    </>
                )}
            </div>
        </div>
    )
}