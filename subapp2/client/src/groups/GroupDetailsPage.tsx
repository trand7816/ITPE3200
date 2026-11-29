import { useState, type FormEvent } from 'react'
import { Button, Form } from 'react-bootstrap'
import { getStudents } from '../services/studentService'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import * as GroupService from '../services/GroupService'
import type { GroupDetails } from '../types/group'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import BackLink from '../components/BackLink'
import { useAuth } from '../contexts/AuthContext'

// Shows one group with its members. Teachers can also edit, delete and add or remove members; students can leave the group.
export default function GroupDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const groupId = Number(id)
    const queryClient = useQueryClient()
    const { user } = useAuth()
    // Students can also open this page, but only teachers can edit, delete and manage members
    const isTeacher = user?.role === 'Teacher'

    const { data: group, isLoading, error, refetch } = useQuery<GroupDetails, Error>({
        queryKey: ['groups', groupId],
        queryFn: () => GroupService.getGroup(groupId),
        enabled: !!id,
    })

    // All students, for the "Add a student" dropdown (like Model.Students in Subapp 1)
    const { data: students } = useQuery({
        queryKey: ['students'],
        queryFn: getStudents,
        enabled: isTeacher,
    })

    // The student chosen in the dropdown ('' = nothing chosen yet)
    const [selectedStudentId, setSelectedStudentId] = useState('')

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

    // Adds the chosen student to the group, like AssignStudent in Subapp 1.
    // Same pattern as removeMutation: the group is fetched again afterwards.
    const addMutation = useMutation({
        mutationFn: (studentId: number) => GroupService.addGroupMember(groupId, studentId),
        onSuccess: () => {
            setSelectedStudentId('')
            queryClient.invalidateQueries({ queryKey: ['groups'] })
            queryClient.invalidateQueries({ queryKey: ['sessions'] })
            queryClient.invalidateQueries({ queryKey: ['students'] })
        },
    })

    // Students who are not already in this group
    const availableStudents = students?.filter(
        student => !group?.members.some(member => member.studentId === student.id)
    ) ?? []

    // Sends the chosen student to the API (the form's onSubmit, as in Demo-React-6)
    function handleAddMember(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        addMutation.mutate(Number(selectedStudentId))
    }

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
                            {isTeacher ? (
                                <div className="d-flex gap-1 flex-shrink-0">
                                    <Link to={`/groups/${group.id}/edit`} className="btn btn-sm btn-outline-secondary"
                                        aria-label={`Edit ${group.name}`} title="Edit group">
                                        <i className="bi bi-pencil" aria-hidden="true"></i>
                                    </Link>
                                    <Link to={`/groups/${group.id}/delete`} className="btn btn-sm btn-outline-danger"
                                        aria-label={`Delete ${group.name}`} title="Delete group">
                                        <i className="bi bi-trash3" aria-hidden="true"></i>
                                    </Link>
                                </div>
                            ) : (
                                <Link to={`/groups/${group.id}/leave`} className="btn btn-sm btn-outline-danger flex-shrink-0">
                                    Leave group
                                </Link>
                            )}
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
                                            {isTeacher && (
                                                <Button variant="outline-danger" size="sm"
                                                    onClick={() => removeMutation.mutate(member.studentId)}
                                                    disabled={removeMutation.isPending}
                                                    aria-label={`Remove ${member.name} from the group`} title="Remove from group">
                                                    <i className="bi bi-x-lg" aria-hidden="true"></i>
                                                </Button>
                                            )}
                                        </li>
                                    ))}
                                </ul>
                            )}

                            {/* Teacher adds a student to the group */}
                            {isTeacher && (
                                <Form onSubmit={handleAddMember} className="border-top pt-3 mt-3">
                                    {addMutation.error && <ErrorAlert error={addMutation.error} />}
                                    <Form.Label htmlFor="studentId">Add a student</Form.Label>
                                    <div className="d-flex gap-2">
                                        <Form.Select
                                            id="studentId"
                                            value={selectedStudentId}
                                            onChange={e => setSelectedStudentId(e.target.value)}
                                            required
                                        >
                                            <option value="">-- Select student --</option>
                                            {availableStudents.map(student => (
                                                <option key={student.id} value={student.id}>{student.name}</option>
                                            ))}
                                        </Form.Select>
                                        <Button type="submit" className="flex-shrink-0"
                                            disabled={addMutation.isPending || group.memberCount >= group.maxSize}>
                                            Add student
                                        </Button>
                                    </div>
                                </Form>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}