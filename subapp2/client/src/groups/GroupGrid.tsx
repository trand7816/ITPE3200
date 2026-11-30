import {Card, Col, Row } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Group } from '../types/group'

interface GroupGridProps { groups: Group[] }

// Shows groups as cards.
// Grid layout from ItemGrid in Demo-React-4.
export default function GroupGrid({ groups }: GroupGridProps) {
    return (
        <Row xs={1} sm={2} xl={3} className="g-3">
            {groups.map(group => (
                <Col key={group.id}>
                    <Card className="h-100">
                        <Card.Body>
                            <h2 className="h5 mb-0 text-break">{group.name || `Group ${group.id}`}</h2>
                            <p className="small mb-2">Course session: {group.courseSessionName}</p>
                            <div className="my-3">
                                <span className="stat-pill">{group.memberCount} / {group.maxSize} members</span>
                            </div>
                            <Link to={`/groups/${group.id}`} className="btn btn-primary">Details</Link>
                        </Card.Body>
                    </Card>
                </Col>
            ))}
        </Row>
    )
}
