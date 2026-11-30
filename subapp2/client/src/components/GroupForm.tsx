import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { Group } from '../types/group'
import type { Session } from '../types/session'
import { createGroup, updateGroup } from '../services/GroupService'
import { ApiError } from '../services/apiClient'
import type { ValidationErrors } from '../services/apiClient'

interface GroupFormProps {
    group?: Group
    sessions: Session[]
    onSuccess: () => void
}

export default function GroupForm({ group, sessions, onSuccess }: GroupFormProps) {
    const [name, setName] = useState(group?.name ?? '')
    const [maxSize, setMaxSize] = useState(group?.maxSize ?? 1)
    const [courseSessionId, setCourseSessionId] = useState(group?.courseSessionId ?? 0)
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})
    const isEditing = group !== undefined

    //Handles both creation and updating of groups
    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        setError('')
        setValidationErrors({})
        setIsSubmitting(true)

        const groupData = {
            name: name || null,
            maxSize: maxSize,
            courseSessionId: courseSessionId
        }

        try {
            if (group) {
                await updateGroup(group.id, groupData)
            } else {
                await createGroup(groupData)
            }

            onSuccess()
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
                setValidationErrors(err.validationErrors)
            } else {
                setError('Could not save the group.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    return (
        <form onSubmit={handleSubmit} className="card p-4">
            <p className="eyebrow mb-1">Groups</p>
            <h1 className="h3 mb-3">{isEditing ? 'Update group' : 'Create group'}</h1>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="mb-3">
                <label htmlFor="name" className="form-label">Group name</label>
                <input
                    id="name"
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    maxLength={20}
                    //pattern that matches server validation in GroupDto.cs
                    pattern={"[0-9a-zA-ZæøåÆØÅ. '*\\-]{1,20}"}
                    title="Group name must contain 1 to 20 valid characters."
                />
                <div className="text-danger">
                    {validationErrors.Name?.join(' ')}
                </div>
            </div>

            <div className="mb-3">
                <label htmlFor="maxSize" className="form-label">Maximum group size</label>
                <input
                    id="maxSize"
                    type="number"
                    className="form-control"
                    value={maxSize}
                    onChange={e => setMaxSize(Number(e.target.value))}
                    min={1}
                    //Max value of int ((2^31)-1) that matches server validation in GroupDto.cs
                    max={2147483647}
                    required
                />
                <div className="text-danger">
                    {validationErrors.MaxSize?.join(' ')}
                </div>
            </div>

            <div className="mb-3">
                <label htmlFor="courseSessionId" className="form-label">Course session</label>
                <select
                    id="courseSessionId"
                    className="form-select"
                    value={courseSessionId || ''}
                    onChange={e => setCourseSessionId(Number(e.target.value))}
                    disabled={isEditing}
                    required
                >
                    <option value="">Select a course session</option>

                    {sessions.map(session => (
                        <option key={session.id} value={session.id}>
                            {session.name}
                        </option>
                    ))}
                </select>
                <div className="text-danger">
                    {validationErrors.CourseSessionId?.join(' ')}
                </div>
            </div>

            <button
                type="submit"
                className="btn btn-primary w-100 py-2 mt-2"
                disabled={isSubmitting}
            >
                {isEditing ? 'Update group' : 'Create group'}
            </button>
        </form>
    )
}