import {Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Session } from '../types/session'

interface SessionGridProps { sessions: Session[] }

// Shows sessions as cards, like _SessionOverviewCard in Subapp 1.
// Grid layout from ItemGrid in Demo-React-4.
export default function SessionGrid({ sessions }: SessionGridProps) {
    return (
        <Row xs={1} sm={2} xl={3} className="g-3">
            {sessions.map(session => (
                <Col key={session.id}>
                    <Card className="h-100">
                        <Card.Body>
                            <h2 className="h5 mb-0 text-break">{session.name}</h2>
                            <div className="my-3">
                                <span className="stat-pill">
                                    {session.maxGroups} {session.maxGroups === 1 ? 'group' : 'groups'}
                                </span>
                            </div>
                            <Link to={`/sessions/${session.id}`} className="btn btn-primary">
                                View details<i className="bi bi-arrow-right ms-1" aria-hidden="true"></i>
                            </Link>
                        </Card.Body>
                    </Card>
                </Col>
            ))}
        </Row>
    )
}
