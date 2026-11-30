import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { Student } from '../types/student'
import { createStudent, updateStudent } from '../services/studentService'
import { ApiError } from '../services/apiClient'
import type { ValidationErrors } from '../services/apiClient'

interface StudentFormProps {
    student?: Student
    onSuccess: () => void
}

export default function StudentForm({ student, onSuccess }: StudentFormProps) {
    const [name, setName] = useState(student?.name ?? '')
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})

    const isEditing = student !== undefined

    //Handles creation and updating of students
    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        setError('')
        setValidationErrors({})
        setIsSubmitting(true)

        const studentData = {
            name: name
        }

        try {
            if (student) {
                await updateStudent(student.id, studentData)
            } else {
                await createStudent(studentData)
            }

            onSuccess()
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
                setValidationErrors(err.validationErrors)
            } else {
                setError('Could not save the student.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }
    return (
        <form onSubmit={handleSubmit} className="card p-4">
            <p className="eyebrow mb-1">Students</p>
            <h1 className="h3 mb-3">{isEditing ? 'Update student' : 'Create student'}</h1>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="mb-3">
                <label htmlFor="name" className="form-label">Student name</label>
                <input
                    id="name"
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    minLength={2}
                    maxLength={50}
                    //Pattern that matches server validation in StudentDto.cs
                    pattern={"[a-zA-ZæøåÆØÅ. \\-]{2,50}"}
                    title="Student name must contain 2 to 50 valid characters."
                    required
                />
                <div className="text-danger">
                    {validationErrors.Name?.join(' ')}
                </div>
            </div>

            <button
                type="submit"
                className="btn btn-primary w-100 py-2 mt-2"
                disabled={isSubmitting}
            >
                {isEditing ? 'Update student' : 'Create student'}
            </button>
        </form>
    )
}