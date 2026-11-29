import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as StudentService from '../services/studentService'
import type { StudentDetails } from '../types/student'
import StudentForm from '../components/StudentForm'
import BackLink from '../components/BackLink'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'

//Displays the form for creating or updating a student
export default function StudentFormPage() {
    const { id } = useParams<{ id: string }>()
    const studentId = Number(id)
    const isEditing = id !== undefined

    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const studentQuery = useQuery<StudentDetails, Error>({
        queryKey: ['students', studentId],
        queryFn: () => StudentService.getStudent(studentId),
        enabled: isEditing,
    })

    //Refreshes cached data after a successful create or update
    function handleSuccess() {
        queryClient.invalidateQueries({ queryKey: ['students'] })
        queryClient.invalidateQueries({ queryKey: ['groups'] })
        queryClient.invalidateQueries({ queryKey: ['sessions'] })
        navigate('/students')
    }

    return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <BackLink />

                {studentQuery.isLoading && (
                    <LoadingSpinner text="Loading form..." />
                )}

                {studentQuery.error && (
                    <ErrorAlert
                        error={studentQuery.error}
                        onRetry={studentQuery.refetch}
                    />
                )}

                {!studentQuery.error && (!isEditing || studentQuery.data) && (
                    <StudentForm
                        key={id ?? 'new'}
                        student={studentQuery.data}
                        onSuccess={handleSuccess}
                    />
                )}
            </div>
        </div>
    )
}