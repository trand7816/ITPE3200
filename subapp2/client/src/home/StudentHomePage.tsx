import { Link } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { getMyGroups } from '../services/studentService'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import { EmptyState } from '../components/EmptyState'
import { Row, Col } from 'react-bootstrap'

// Greeting based on the time of day
function getGreeting(hour: number) {
    if (hour < 12) return 'Good morning'
    if (hour < 18) return 'Good afternoon'
    return 'Good evening'
}

// Student home page
export default function StudentHomePage() {
    const now = new Date()
    // Gives the date in weekday/date/month format
    const date = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })
    // The logged-in student's groups (GET /api/student/me), as in Demo-React-3
    const { data: groups, isLoading, error, refetch } = useQuery({
        queryKey: ['groups', 'me'],
        queryFn: getMyGroups,
    })

    return (
        <>
            <section className="row g-3">
                <header className="greeting col-lg-5">
                    <div className="greeting-text">
                        <span className="d-inline-block mb-1">{date}</span>
                        <h1 className="mb-3">{getGreeting(now.getHours())}!</h1>
                        {groups && (
                            <span className="stat-pill d-inline-block mb-4 me-2">
                                {groups.length} {groups.length === 1 ? 'group' : 'groups'}
                            </span>
                        )}
                        <a href="#my-groups" className="btn btn-primary">See your groups</a>
                    </div>
                </header>

                {/* Steps for joining a session, same style as on the welcome page */}
                <div className="col-lg-7 mt-lg-5">
                    <div className="card join-card p-4">
                        <h2 className="display-6 fw-medium">Join a session</h2>
                        <ol className="list-unstyled mb-3">
                            <li className="join-group-row mb-2"><strong>1</strong> • Enter a join code</li>
                            <li className="join-group-row mb-2"><strong>2</strong> • Choose a group</li>
                            <li className="join-group-row"><strong>3</strong> • Get to work!</li>
                        </ol>
                        <Link to="/join" className="btn btn-primary align-self-start">
                            Start<i className="bi bi-arrow-right ms-1" aria-hidden="true"></i>
                        </Link>
                    </div>
                </div>
            </section>

            {/* The student's groups, translated from _MyGroups.cshtml in Subapp 1 */}
            <section id="my-groups" className="session-overview mt-4">
                <h2 className="h4 mb-3">Your groups</h2>
                {isLoading && <LoadingSpinner text="Loading your groups..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {groups && groups.length === 0 && (
                    <EmptyState message="You haven't joined any groups yet. Use the join code from your teacher to get started." />
                )}

                {groups && groups.length > 0 && (
                    <Row xs={1} md={3} className="g-3">
                        {groups.map(group => (
                            <Col key={group.id}>
                                <article className="session-card h-100 position-relative">
                                    <h3 className="h5 mt-3 mb-1">
                                        <Link to={`/groups/${group.id}`} className="stretched-link text-reset text-decoration-none">
                                            {group.name || `Group ${group.id}`}
                                        </Link>
                                    </h3>
                                    <p className="session-code mt-3">{group.courseSessionName}</p>
                                    <span className="stat-pill">{group.memberCount} / {group.maxSize} members</span>
                                </article>
                            </Col>
                        ))}
                    </Row>
                )}
            </section>
        </>
    )
}