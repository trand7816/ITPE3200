import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Session } from '../types/session'

interface SessionTableProps { sessions : Session[]}

// Shows sessions in a table. Only displays the data it receives (Demo-React-4);
// fetching is done by SessionListPage.
export default function SessionTable({ sessions } : SessionTableProps) {
    return (
        <div className="table-card">
            <Table hover responsive>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Join code</th>
                        <th>Groups</th>
                        <th>Group size</th>
                        <th>Assignment type</th>
                    </tr>
                </thead>
                <tbody>
                    {sessions.map(session => (
                        <tr key={session.id}>
                            <td>
                                <Link to={`/sessions/${session.id}`}>{session.name}</Link>
                            </td>
                            <td>{session.joinCode}</td>
                            <td>{session.maxGroups}</td>
                            <td>{session.groupSize}</td>
                            <td>{session.randomAssignment ? 'Random' : 'Students choose'}</td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}