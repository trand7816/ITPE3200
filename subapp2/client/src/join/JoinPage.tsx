import { useState } from 'react'
import type { SubmitEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { SessionDetails } from '../types/session'
import type { GroupDetails } from '../types/group'
import { joinSession, joinGroup } from '../services/joinService'
import { ApiError } from '../services/apiClient'

export default function JoinPage() {
    const [joinCode, setJoinCode] = useState('')
    const [session, setSession] = useState<SessionDetails | null>(null)
    const [assignedGroup, setAssignedGroup] = useState<GroupDetails | null>(null)
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const queryClient = useQueryClient()

    //Validates the join code and handles manual or random assignment
    async function handleJoinCode(e: SubmitEvent<HTMLFormElement>) {
        e.preventDefault()

        setError('')
        setSession(null)
        setAssignedGroup(null)
        setIsSubmitting(true)

        try {
            const result = await joinSession({ joinCode: joinCode })
            //manual assignment
            if ('groups' in result) {
                setSession(result)
            } 
            //random assignment
            else {
                setAssignedGroup(result)
                queryClient.invalidateQueries({ queryKey: ['myGroups'] })
            }
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Could not join the course session.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }

    //Joins the selected group in a manual assignment session
    async function handleJoinGroup(group: GroupDetails) {
        setError('')
        setIsSubmitting(true)

        try {
            await joinGroup(group.id, { joinCode: joinCode })

            setAssignedGroup(group)
            setSession(null)

            queryClient.invalidateQueries({ queryKey: ['myGroups'] })
        } catch (err) {
            if (err instanceof ApiError) {
                setError(err.message)
            } else {
                setError('Could not join the group.')
            }
        } finally {
            setIsSubmitting(false)
        }
    }
    return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <h1>Join a session</h1>

                {error && (
                    <div className="alert alert-danger" role="alert">
                        {error}
                    </div>
                )}

                {/* Join code form */}
                {!session && !assignedGroup && (
                    <form onSubmit={handleJoinCode}>
                        <div className="mb-3">
                            <label htmlFor="joinCode" className="form-label">
                                Join code
                            </label>
                            <input
                                id="joinCode"
                                type="text"
                                className="form-control"
                                value={joinCode}
                                onChange={e => setJoinCode(e.target.value)}
                                required
                                disabled={isSubmitting}
                            />
                        </div>

                        <button
                            type="submit"
                            className="btn btn-primary"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? 'Joining...' : 'Join session'}
                        </button>
                    </form>
                )}

                {/* Manual group selection */}
                {session && (
                    <div>
                        <h2>{session.name}</h2>
                        <p>Select a group to join.</p>

                        {session.groups.length === 0 && (
                            <p>No groups available.</p>
                        )}

                        {session.groups.map(group => (
                            <div className="card mb-3" key={group.id}>
                                <div className="card-body">
                                    <h5 className="card-title">
                                        {group.name || `Group ${group.id}`}
                                    </h5>

                                    <p>
                                        Members: {group.memberCount} / {group.maxSize}
                                    </p>

                                    <button
                                        type="button"
                                        className="btn btn-primary"
                                        disabled={
                                            isSubmitting ||
                                            group.memberCount >= group.maxSize
                                        }
                                        onClick={() => handleJoinGroup(group)}
                                    >
                                        {group.memberCount >= group.maxSize
                                            ? 'Group full'
                                            : 'Join group'}
                                    </button>
                                </div>
                            </div>
                        ))}

                        <button
                            type="button"
                            className="btn btn-secondary"
                            disabled={isSubmitting}
                            onClick={() => {
                                setSession(null)
                                setError('')
                            }}
                        >
                            Back
                        </button>
                    </div>
                )}

                {/* Successful group assignment */}
                {assignedGroup && (
                    <div className="alert alert-success" role="status">
                        <h4>Successfully joined!</h4>
                        <p>
                            You have joined{' '}
                            {assignedGroup.name || `Group ${assignedGroup.id}`}.
                        </p>

                        <button
                            type="button"
                            className="btn btn-success"
                            onClick={() => {
                                setAssignedGroup(null)
                                setJoinCode('')
                            }}
                        >
                            Join another session
                        </button>
                    </div>
                )}
            </div>
        </div>
    )
}