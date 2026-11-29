import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Group } from '../types/group'

interface GroupTableProps { groups: Group[] }

// Shows groups in a table
// On small screens the session column is hidden and shown under the group name instead.
// TODO: member dropdown when the API sends members in the list, and Edit/Delete (tasks 18 and 19).
export default function GroupTable({ groups }: GroupTableProps) {
    return (
        <div className="table-card">
            <Table responsive className="align-middle">
                <thead>
                    <tr>
                        <th>Group name</th>
                        <th className="d-none d-sm-table-cell">Course session</th>
                        <th>Members</th>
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
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}