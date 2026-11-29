import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Group } from '../types/group'

interface GroupTableProps { groups: Group[] }

// Shows groups in a table
// On small screens the session column is hidden and shown under the group name instead.
// TODO: member dropdown when the API sends members in the list.
export default function GroupTable({ groups }: GroupTableProps) {
    return (
        <div className="table-card">
            <Table responsive className="align-middle">
                <thead>
                    <tr>
                        <th>Group name</th>
                        <th className="d-none d-sm-table-cell">Course session</th>
                        <th>Members</th>
                        <th className="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {groups.map(group => (
                        <tr key={group.id}>
                            <td>
                                <Link to={`/groups/${group.id}`}>{group.name}</Link>
                                <div className="small text-muted d-sm-none">{group.courseSessionName}</div>
                            </td>
                            <td className="d-none d-sm-table-cell">{group.courseSessionName}</td>
                            <td><span className="stat-pill">{group.memberCount} / {group.maxSize}</span></td>
                            <td className="col-fit">
                                <div className="d-flex justify-content-end gap-1">
                                    {/* TODO: edit page (task 18) and delete (task 19) */}
                                    <Link to={`/groups/${group.id}/edit`} className="btn btn-sm btn-outline-secondary"
                                        aria-label={`Edit ${group.name}`} title="Edit group">
                                        <i className="bi bi-pencil" aria-hidden="true"></i>
                                    </Link>
                                    <Link to={`/groups/${group.id}/delete`} className="btn btn-sm btn-outline-danger"
                                        aria-label={`Delete ${group.name}`} title="Delete group">
                                        <i className="bi bi-trash3" aria-hidden="true"></i>
                                    </Link>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}