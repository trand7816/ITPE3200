import { useState } from 'react'
import { Carousel, Row, Col } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getSessions } from '../services/sessionService'
import { getGroups } from '../services/GroupService'
import { useAuth } from '../contexts/AuthContext'
import { getGreeting } from './getGreeting'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import JoinCodeModal from '../components/JoinCodeModal'
import type { Session } from '../types/session'
import SessionCard from './SessionCard'

// Teacher home page, translated from Views/Home/Teacher.cshtml in Subapp 1
export default function TeacherHomePage() {
    const { user } = useAuth()

    const now = new Date()

    const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

    // The part of the email before @, like TeacherName in HomeController (Subapp 1)
    const name = user?.email.split('@')[0]

    const {
        data: sessions,
        isLoading: sessionsLoading,
        error: sessionsError,
        refetch: refetchSessions,
    } = useQuery({ queryKey: ['sessions'], queryFn: getSessions })
    const {
        data: groups,
        isLoading: groupsLoading,
        error: groupsError,
        refetch: refetchGroups,
    } = useQuery({ queryKey: ['groups'], queryFn: () => getGroups() })

    const isLoading = sessionsLoading || groupsLoading
    const error = sessionsError || groupsError
    const handleRetry = () => {
        if (sessionsError) refetchSessions()
        if (groupsError) refetchGroups()
    }

    // The session whose join code is shown in full screen (null = modal closed)
    const [codeSession, setCodeSession] = useState<Session | null>(null)

    return (
        <>
            <section className="row g-3">
                <header className="greeting col-lg-5">
                    <div className="greeting-text">
                        <span className="d-inline-block mb-1">{date}</span>
                        <h1 className="mb-3">{getGreeting(now.getHours())}, {name}!</h1>
                        <div className="d-flex gap-2">
                            {sessions && <span className="stat-pill d-inline-block mb-4">{sessions.length} sessions</span>}
                            {groups && <span className="stat-pill d-inline-block mb-4">{groups.length} groups</span>}
                        </div>
                        <div className="d-flex gap-2">
                            <Link to="/sessions/new" className="btn btn-primary">Create session</Link>
                            <Link to="/groups/new" className="btn btn-secondary">Add group</Link>
                        </div>
                    </div>
                </header>
                <aside className="col-lg-7 mt-lg-5" aria-label="Tips">
                    <Carousel>
                        <Carousel.Item>
                            <div className="item-content">
                                <span className="stat-pill">TIP</span>
                                <h2 className="subheading mt-2">Share the join code on full screen</h2>
                                <p>Click the fullscreen icon on a session card to show the join code on the projector.</p>
                                <a href="#sessions" className="btn btn-primary btn-sm">Go to your sessions</a>
                            </div>
                        </Carousel.Item>
                        <Carousel.Item>
                            <div className="item-content">
                                <span className="stat-pill">TIP</span>
                                <h2 className="subheading mt-2">Get an overview of each session's groups</h2>
                                <p>See which students have joined and how full each group is.</p>
                                <Link to="/groups" className="btn btn-primary btn-sm">View groups</Link>
                            </div>
                        </Carousel.Item>
                        <Carousel.Item>
                            <div className="item-content">
                                <span className="stat-pill">TIP</span>
                                <h2 className="subheading mt-2">Randomize group formation</h2>
                                <p>Randomize groups to promote collaboration.</p>
                                <Link to="/sessions/new" className="btn btn-primary btn-sm">Try it</Link>
                            </div>
                        </Carousel.Item>
                    </Carousel>
                </aside>

            </section>
            <section id="sessions" className="session-overview mt-3">
                <h2 className="mb-4">Your sessions</h2>

                {isLoading && <LoadingSpinner text="Loading your sessions..." />}
                {error && <ErrorAlert error={error} onRetry={handleRetry} />}

                {!isLoading && !error && sessions && sessions.length === 0 && (
                    <div className="session-card text-center">
                        <p className="mb-3">You have no sessions yet.</p>
                        <Link to="/sessions/new" className="btn btn-primary">Create your first session</Link>
                    </div>
                )}

                {!error && sessions && sessions.length > 0 && (
                    <Row xs={1} sm={2} lg={3} className="g-3">
                        {sessions.map(session => {
                            // Number of groups in this session, counted from the group list
                            const groupCount = groups?.filter(g => g.courseSessionId === session.id).length ?? 0

                            return (
                                <Col key={session.id}>
                                    <SessionCard
                                        session={session}
                                        groupCount={groupCount}
                                        onShowCode={setCodeSession}
                                    />
                                </Col>
                            )
                        })}

                    </Row>
                )}
                {codeSession && (
                    <JoinCodeModal
                        show={codeSession !== null}
                        onHide={() => setCodeSession(null)}
                        sessionName={codeSession.name}
                        joinCode={codeSession.joinCode}
                    />
                )}

            </section>
        </>
    )
}