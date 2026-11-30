import { useState } from 'react'
import type { SubmitEvent } from 'react'
import type { Session } from '../types/session'
import { createSession, updateSession } from '../services/sessionService'
import { ApiError } from '../services/apiClient'
import type { ValidationErrors } from '../services/apiClient'

interface SessionFormProps {
    session?: Session
    onSuccess: () => void
}

export default function SessionForm({ session, onSuccess }: SessionFormProps) {
    const [name, setName] = useState(session?.name ?? '')
    const [maxGroups, setMaxGroups] = useState(session?.maxGroups ?? 10)
    const [groupSize, setGroupSize] = useState(4)
    const [randomAssignment, setRandomAssignment] = useState(session?.randomAssignment ?? false)
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [validationErrors, setValidationErrors] = useState<ValidationErrors>({})
    
    const isEditing = session !== undefined

    //Handles creation and updating of sessions
    async function handleSubmit(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        setError('')
        setValidationErrors({})
        setIsSubmitting(true)

        const sessionData = {
            name: name,
            maxGroups: maxGroups,
            randomAssignment: randomAssignment
        }

        try {
            if (session) {
                await updateSession(session.id, sessionData)
            } else {
                await createSession({
                    //Copies the properties from sessionData and includes groupSize
                    ...sessionData,
                    groupSize: groupSize
                })
            }

            onSuccess()
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
                setValidationErrors(err.validationErrors)
            } else {
                setError('Could not save the session.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }
    
    return (
         <form onSubmit={handleSubmit} className="card p-4">
            <p className="eyebrow mb-1">Course sessions</p>
            <h1 className="h3 mb-3">{isEditing ? 'Update session' : 'Create session'}</h1>

            {error && <div className="alert alert-danger">{error}</div>}

            <div className="mb-3">
                <label htmlFor="name" className="form-label">Session name</label>
                <input
                    id="name"
                    type="text"
                    className="form-control"
                    value={name}
                    onChange={e => setName(e.target.value)}
                    maxLength={100}
                    title="Session name cannot exceed 100 characters."
                    required
                />
                <div className="text-danger">
                    {validationErrors.Name?.join(' ')}
                </div>
            </div>

            <div className="mb-3">
                <label htmlFor="maxGroups" className="form-label">Number of groups</label>
                <input
                    id="maxGroups"
                    type="number"
                    className="form-control"
                    value={maxGroups}
                    onChange={e => setMaxGroups(Number(e.target.value))}
                    min={1}
                    max={20}
                    required
                />
                <div className="text-danger">
                    {validationErrors.MaxGroups?.join(' ')}
                </div>
            </div>

            {/* Group size is only used when creating a session */}
            {!isEditing && (
                <div className="mb-3">
                    <label htmlFor="groupSize" className="form-label">Students per group</label>
                    <input
                        id="groupSize"
                        type="number"
                        className="form-control"
                        value={groupSize}
                        onChange={e => setGroupSize(Number(e.target.value))}
                        min={1}
                        max={50}
                        required
                    />
                    <div className="text-danger">
                        {validationErrors.GroupSize?.join(' ')}
                    </div>
                </div>
            )}

            <div className="form-check mb-3">
                <input
                    id="randomAssignment"
                    type="checkbox"
                    className="form-check-input"
                    checked={randomAssignment}
                    onChange={e => setRandomAssignment(e.target.checked)}
                />
                <label htmlFor="randomAssignment" className="form-check-label">
                    Random assignment
                </label>
            </div>

            <button
                type="submit"
                className="btn btn-primary w-100 py-2 mt-2"
                disabled={isSubmitting}
            >
                {isEditing ? 'Update session' : 'Create session'}
            </button>
        </form>
    )

}