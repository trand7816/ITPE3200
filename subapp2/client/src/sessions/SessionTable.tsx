import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Session } from '../types/session'

interface SessionTableProps { sessions: Session[] }

// Shows sessions in a table. Only displays the data it receives (Demo-React-4);
export default function SessionTable({ sessions }: SessionTableProps) {
    return (
        <div className="table-card">
            <Table responsive>
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Join code</th>
                        <th>Groups</th>
                        <th>Assignment type</th>
                        <th className="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {sessions.map(session => (
                        <tr key={session.id}>
                            <td>
                                <Link to={`/sessions/${session.id}`}>{session.name}</Link>
                            </td>
                            <td>{session.joinCode}</td>
                            <td><span className="stat-pill">{session.maxGroups}</span></td>
                            <td>{session.randomAssignment ? 'Random' : 'Students choose'}</td>
                            <td className="text-end">
                                <Link to={`/sessions/${session.id}/edit`} className="btn btn-sm btn-outline-secondary me-2">
                                    <i className="bi bi-pencil" aria-hidden="true"></i>
                                </Link>
                                <Link to={`/sessions/${session.id}/delete`} className="btn btn-sm btn-outline-danger">
                                    <i className="bi bi-trash3" aria-hidden="true"></i>
                                </Link>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}