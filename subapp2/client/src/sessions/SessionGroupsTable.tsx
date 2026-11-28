import { Fragment, useState } from 'react'
import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { GroupDetails } from '../types/group'

interface SessionGroupsTableProps {
    groups: GroupDetails[]
}
// Displays the groups in a session, with a dropdown row (like the group table in Session/Details in subapp1)
export default function SessionGroupsTable({ groups }: SessionGroupsTableProps) {
    const [openGroupId, setOpenGroupId] = useState<number | null>(null)

    // Opens the clicked group, or closes it if it is already open
    const toggleGroup = (groupId: number) =>
        setOpenGroupId(prev => (prev === groupId ? null : groupId))

    return (
        <div className="table-card">
            <Table responsive className="align-middle">
                <thead>
                    <tr>
                        <th className="col-fit"><span className="visually-hidden">Show members</span></th>
                        <th>Group</th>
                        <th className="text-end">Members</th>
                    </tr>
                </thead>
                <tbody>
                    {groups.map(group => {
                        const isOpen = openGroupId === group.id

                        return (
                            <Fragment key={group.id}>
                                <tr className="group-row">
                                    <td>
                                        <button type="button" className="btn btn-sm members-toggle"
                                            onClick={() => toggleGroup(group.id)} aria-expanded={isOpen}
                                            aria-label={`Show members of ${group.name}`}
                                            title="Show members">
                                            <i className="bi bi-chevron-right" aria-hidden="true"></i>
                                        </button>
                                    </td>
                                    <td><Link to={`/groups/${group.id}`}>{group.name}</Link></td>
                                    <td className="text-end">
                                        <span className="stat-pill">{group.memberCount} / {group.maxSize}</span>
                                    </td>
                                </tr>

                                {isOpen && (
                                    <tr className="member-row">
                                        <td colSpan={3}>
                                            <p className="small text-uppercase text-muted mb-2">Members</p>
                                            {group.members.length === 0 ? (
                                                <p className="mb-0">No members yet.</p>
                                            ) : (
                                                <ul className="list-unstyled d-flex flex-wrap gap-2 mb-0">
                                                    {group.members.map(member => (
                                                        <li key={member.studentId} className="stat-pill">{member.name}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </td>
                                    </tr>
                                )}
                            </Fragment>
                        )
                    })}
                </tbody>
            </Table>
        </div>
    )
}