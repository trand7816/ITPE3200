import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as StudentService from '../services/studentService'
import type { StudentDetails } from '../types/student'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import DeleteConfirmCard from '../components/DeleteConfirmCard'

// Confirmation page before a student is deleted, like Student/Delete in Subapp 1.
export default function StudentDeletePage() {
    const { id } = useParams<{ id: string }>()
    const studentId = Number(id)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: student, isLoading, error, refetch } = useQuery<StudentDetails, Error>({
        queryKey: ['students', studentId],
        queryFn: () => StudentService.getStudent(studentId),
        enabled: !!id,
    })

    // Same pattern as SessionDeletePage: mark the cached data as outdated and go back to the list
    const deleteMutation = useMutation({
        mutationFn: () => StudentService.deleteStudent(studentId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['students'], refetchType: 'none' })
            queryClient.invalidateQueries({ queryKey: ['groups'], refetchType: 'none' })
            queryClient.invalidateQueries({ queryKey: ['sessions'], refetchType: 'none' })
            navigate('/students')
        },
    })

    const groupCount = student?.groups.length ?? 0

    return (
        <div className="row justify-content-center py-4">
            <div className="col-md-8 col-lg-6">
                {isLoading && <LoadingSpinner text="Loading student..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {student && (
                    <DeleteConfirmCard
                        title="Delete student"
                        question="Are you sure you want to delete this student?"
                        warning={groupCount > 0
                            ? `This student is a member of ${groupCount} ${groupCount === 1 ? 'group' : 'groups'}. The memberships will be removed, but the groups themselves will not be deleted.`
                            : undefined}
                        isPending={deleteMutation.isPending}
                        error={deleteMutation.error}
                        onConfirm={() => deleteMutation.mutate()}
                    >
                        <dl className="row g-0 mb-4 detail-list">
                            <dt className="col-5 col-sm-4 eyebrow">Name</dt>
                            <dd className="col-7 col-sm-8">{student.name}</dd>

                            <dt className="col-5 col-sm-4 eyebrow">Groups</dt>
                            <dd className="col-7 col-sm-8">{groupCount}</dd>
                        </dl>
                    </DeleteConfirmCard>
                )}
            </div>
        </div>
    )
}