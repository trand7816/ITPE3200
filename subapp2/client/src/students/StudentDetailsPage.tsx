import { useQuery } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { Table } from 'react-bootstrap'
import * as StudentService from '../services/studentService'
import type { StudentDetails } from '../types/student'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import { EmptyState } from '../components/EmptyState'
import BackLink from '../components/BackLink'

// Shows one student's details and current groups.
export default function StudentDetailsPage() {
    const { id } = useParams<{ id: string }>()
    const studentId = Number(id)

    const { data: student, isLoading, error, refetch } = useQuery<StudentDetails, Error>({
        queryKey: ['students', studentId],
        queryFn: () => StudentService.getStudent(studentId),
        enabled: !!id,
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <BackLink />
                {isLoading && <LoadingSpinner text="Loading student..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {student && (
                    <>
                        <header className="d-flex justify-content-between align-items-start gap-3 mb-4">
                            <div>
                                <p className="eyebrow mb-1">Details</p>
                                <h1 className="h3 mb-1">{student.name}</h1>
                            </div>
                            <div className="d-flex gap-1 flex-shrink-0">
                                {/* TODO: edit page (task 18) and delete (task 19) */}
                                <Link to={`/students/${student.id}/edit`} className="btn btn-sm btn-outline-secondary"
                                    aria-label={`Edit ${student.name}`} title="Edit student">
                                    <i className="bi bi-pencil" aria-hidden="true"></i>
                                </Link>
                                <Link to={`/students/${student.id}/delete`} className="btn btn-sm btn-outline-danger"
                                    aria-label={`Delete ${student.name}`} title="Delete student">
                                    <i className="bi bi-trash3" aria-hidden="true"></i>
                                </Link>
                            </div>
                        </header>

                        {/* Student information as a definition list */}
                        <dl className="row g-0 mb-4 detail-list">
                            <dt className="col-5 col-sm-4 eyebrow">Member of</dt>
                            <dd className="col-7 col-sm-8">
                                {student.groups.length} {student.groups.length === 1 ? 'group' : 'groups'}
                            </dd>
                        </dl>

                        {student.groups.length === 0 ? (
                            <EmptyState message="This student is not currently a member of any group." />
                        ) : (
                            <div className="table-card">
                                <Table responsive className="align-middle">
                                    <thead>
                                        <tr>
                                            <th>Group</th>
                                            <th>Course session</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {student.groups.map(group => (
                                            <tr key={group.id}>
                                                <td><Link to={`/groups/${group.id}`}>{group.name}</Link></td>
                                                <td>{group.courseSessionName}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </Table>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    )
}