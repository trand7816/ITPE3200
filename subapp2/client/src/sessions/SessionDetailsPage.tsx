import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { useParams } from 'react-router-dom'
import { Alert, Button, Spinner } from 'react-bootstrap'
import * as SessionService from '../services/sessionService'
import type { SessionDetails } from '../types/session'
import BackLink from '../components/BackLink'
import SessionGroupsTable from './SessionGroupsTable'
import JoinCodeModal from '../components/JoinCodeModal'

// Shows one course session with its groups and members.
// The id is read from the URL with useParams, as in ItemUpdatePage (Demo-React-7).
export default function SessionDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const sessionId = Number(id)
    const [showCode, setShowCode] = useState<boolean>(false)

    const { data: session, isLoading, error } = useQuery<SessionDetails, Error>({
        queryKey: ['sessions', sessionId],
        queryFn: () => SessionService.getSession(sessionId),
        enabled: !!id,
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <BackLink />
                {isLoading && (
                    <Spinner animation="border" role="status">
                        <span className="visually-hidden">Loading session...</span>
                    </Spinner>
                )}
                {error && <Alert variant="danger">{error.message}</Alert>}

                {session && (
                    <>
                        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
                            <div>
                                <p className="eyebrow mb-1">Details</p>
                                <h1 className="h3 mb-1">{session.name}</h1>
                            </div>
                        </header>

                        {/* Session information as a definition list, like Session/Details in Subapp 1 */}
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
                                {/* Same rule as Subapp 1: show "x / y" only if the session has a max */}
                                {session.maxGroups > 0
                                    ? `${session.groups.length} / ${session.maxGroups}`
                                    : session.groups.length}
                            </dd>

                            <dt className="col-5 col-sm-4 eyebrow">Random assignment</dt>
                            <dd className="col-7 col-sm-8">{session.randomAssignment ? 'Yes' : 'No'}</dd>
                        </dl>

                        {/* Groups with members dropdown, like Session/Details in Subapp 1 */}
                        {session.groups.length === 0
                            ? <p>No groups have been created in this session yet.</p>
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