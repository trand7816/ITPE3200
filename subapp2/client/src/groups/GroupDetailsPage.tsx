import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Button } from 'react-bootstrap'
import { Link, useParams } from 'react-router-dom'
import * as GroupService from '../services/GroupService'
import type { GroupDetails } from '../types/group'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import BackLink from '../components/BackLink'

// Shows one group with its members. The teacher can remove a member from the group.
export default function GroupDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const groupId = Number(id)
    const queryClient = useQueryClient()

    const { data: group, isLoading, error, refetch } = useQuery<GroupDetails, Error>({
        queryKey: ['groups', groupId],
        queryFn: () => GroupService.getGroup(groupId),
        enabled: !!id,
    })

    // Removes a student from the group, like RemoveMember in Subapp 1. There is no confirmation page,
    // since the student is not deleted and can join again. useMutation and invalidateQueries as in Demo-React-8:
    // the group is fetched again, so the member list and count are updated.
    const removeMutation = useMutation({
        mutationFn: (studentId: number) => GroupService.removeGroupMember(groupId, studentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] })
            queryClient.invalidateQueries({ queryKey: ['sessions'] })
            queryClient.invalidateQueries({ queryKey: ['students'] })
        },
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <BackLink />
                {isLoading && <LoadingSpinner text="Loading group..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {group && (
                    <>
                        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
                            <div>
                                <p className="eyebrow mb-1">Details</p>
                                <h1 className="h3 mb-1">{group.name}</h1>
                            </div>
                            <div className="d-flex gap-1 flex-shrink-0">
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
                        </header>

                        {/* Group information as a definition list */}
                        <dl className="row g-0 mb-4 detail-list">
                            <dt className="col-5 col-sm-4 eyebrow">Course session</dt>
                            <dd className="col-7 col-sm-8">{group.courseSessionName}</dd>

                            <dt className="col-5 col-sm-4 eyebrow">Members</dt>
                            <dd className="col-7 col-sm-8">
                                <span className="stat-pill">{group.memberCount} / {group.maxSize}</span>
                            </dd>
                        </dl>

                        {/* Member cards */}
                        <div className="card p-4">
                            <h2 className="h5 mt-0 mb-2">Students</h2>
                            {removeMutation.error && <ErrorAlert error={removeMutation.error} />}
                            {group.members.length === 0 ? (
                                <p className="mb-0">No students have joined this group yet.</p>
                            ) : (
                                <ul className="list-unstyled mb-0">
                                    {group.members.map(member => (
                                        <li key={member.studentId} className="d-flex justify-content-between align-items-center py-2">
                                            {member.name}
                                            <Button variant="outline-danger" size="sm"
                                                onClick={() => removeMutation.mutate(member.studentId)}
                                                disabled={removeMutation.isPending}
                                                aria-label={`Remove ${member.name} from the group`} title="Remove from group">
                                                <i className="bi bi-x-lg" aria-hidden="true"></i>
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}