import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import type { SubmitEvent } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import type { SessionDetails } from '../types/session'
import type { GroupDetails } from '../types/group'
import { joinSession, joinGroup } from '../services/joinService'
import { ApiError } from '../services/apiClient'
import JoinProgress from './JoinProgress'
import { getGroup } from '../services/GroupService'


export default function JoinPage() {
    const [joinCode, setJoinCode] = useState('')
    const [session, setSession] = useState<SessionDetails | null>(null)
    const [assignedGroup, setAssignedGroup] = useState<GroupDetails | null>(null)
    const [error, setError] = useState('')
    const [isSubmitting, setIsSubmitting] = useState(false)

    const queryClient = useQueryClient()

    // Gives the whole page the lavender background, like ViewData["BodyClass"] = "join-page" in Subapp 1.
    // The class is removed again when the student leaves the page.
    useEffect(() => {
        document.body.classList.add('join-page')
        return () => document.body.classList.remove('join-page')
    }, [])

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
                queryClient.invalidateQueries({ queryKey: ['groups'] })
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

            setAssignedGroup(await getGroup(group.id))
            setSession(null)

            queryClient.invalidateQueries({ queryKey: ['groups'] })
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
        <div className="row justify-content-center mt-4">
            {/* Step 1: enter the join code (Join.cshtml + _JoinForm.cshtml in Subapp 1) */}
            {!session && !assignedGroup && (
                <div className="col-md-10 col-lg-8">
                    <div className="card join-card p-4">
                        <p className="eyebrow">Ready to join a session?</p>
                        <h1 className="display-6 fw-medium">Enter code</h1>
                        <form onSubmit={handleJoinCode}>
                            {error && <p className="text-danger" role="alert">{error}</p>}
                            <div className="mb-3">
                                <label htmlFor="joinCode" className="visually-hidden">Join code</label>
                                <input
                                    id="joinCode"
                                    type="text"
                                    className="form-control form-control-lg join-code-input"
                                    value={joinCode}
                                    onChange={e => setJoinCode(e.target.value)}
                                    maxLength={6}
                                    autoComplete="off"
                                    required
                                    disabled={isSubmitting}
                                />
                            </div>
                            <button type="submit" className="btn btn-primary w-100 py-3 fs-5" disabled={isSubmitting}>
                                {isSubmitting ? 'Joining...' : 'Join session'}
                            </button>
                        </form>
                    </div>
                    <JoinProgress step={1} />
                </div>
            )}

            {/* Step 2: choose a group in the session (manual assignment) */}
            {session && (
                <div className="col-md-8 col-lg-6">
                    <div className="card join-card p-4 m-0">
                        <p className="eyebrow">Choose a group in</p>
                        <h1 className="display-6 fw-medium mb-3">{session.name}</h1>
                        {error && <p className="text-danger" role="alert">{error}</p>}

                        {session.groups.length === 0 ? (
                            <p>No groups available.</p>
                        ) : (
                            <div className="join-group-list">
                                {[...session.groups].sort((a, b) => a.id - b.id).map(group => (
                                    <div key={group.id} className="join-group-row d-flex justify-content-between align-items-center mb-2 mb-md-0">
                                        <span><strong>{group.name || `Group ${group.id}`}</strong> · {group.memberCount} / {group.maxSize}</span>
                                        {group.memberCount >= group.maxSize ? (
                                            <span className="text-danger">Full</span>
                                        ) : (
                                            <button type="button" className="btn btn-primary btn-sm"
                                                disabled={isSubmitting} onClick={() => handleJoinGroup(group)}>
                                                Join group
                                            </button>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}

                        <button type="button" className="btn btn-link mt-3"
                            disabled={isSubmitting} onClick={() => { setSession(null); setError('') }}>
                            Use another code
                        </button>
                    </div>
                    <JoinProgress step={2} />
                </div>
            )}

            {/* Step 3: confirmation (Joined.cshtml in Subapp 1) */}
            {assignedGroup && (
                <div className="col-md-8 col-lg-6">
                    <div className="card join-card p-4 m-0">
                        <p className="eyebrow">You joined</p>
                        <h1 className="display-6 fw-medium">{assignedGroup.name || `Group ${assignedGroup.id}`}</h1>
                        <p className="mb-3">{assignedGroup.courseSessionName} · {assignedGroup.memberCount} / {assignedGroup.maxSize} members</p>
                        {assignedGroup.members.length > 0 && (
                            <ul className="list-unstyled d-flex flex-wrap justify-content-center gap-2 join-group-row mb-0">
                                {assignedGroup.members.map(member => (
                                    <li key={member.studentId} className="stat-pill text-break">{member.name}</li>
                                ))}
                            </ul>
                        )}
                        <Link to="/student" className="btn btn-primary mt-3">Go to home page</Link>
                    </div>
                    <JoinProgress step={3} />
                </div>
            )}
        </div>
    )
}