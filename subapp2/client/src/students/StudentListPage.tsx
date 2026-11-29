import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import * as StudentService from '../services/studentService'
import type { Student } from '../types/student'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import { EmptyState } from '../components/EmptyState'
import StudentTable from './StudentTable'

// Lists all students
export default function StudentListPage() {
    const { data: students = [], isLoading, error, refetch } = useQuery<Student[], Error>({
        queryKey: ['students'],
        queryFn: StudentService.getStudents,
    })
    return (
        <div className="col-xl-11 mx-auto py-4">
            <header className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <p className="eyebrow mb-1">Overview</p>
                    <h1 className="h3 mb-2">Students</h1>
                    <p className="mb-2">All students across all course sessions</p>
                    <span className="stat-pill">
                        {students.length} {students.length === 1 ? 'student' : 'students'}
                    </span>
                </div>
                {/* TODO: form page from task 18 */}
                <Link to="/students/new" className="btn btn-primary">Add student</Link>
            </header>

            {/* Conditional rendering (Demo-React-4): show loading, error, empty, or table */}
            {isLoading && <LoadingSpinner text="Loading students..." />}
            {error && <ErrorAlert error={error} onRetry={refetch} />}
            {!isLoading && !error && students.length === 0 && (
                <EmptyState message="No students have been registered yet." />
            )}
            {students.length > 0 && <StudentTable students={students} />}
        </div>
    )
}