import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as SessionService from '../services/sessionService'
import type { SessionDetails } from '../types/session'
import SessionForm from '../components/SessionForm'
import BackLink from '../components/BackLink'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'

//Displays the form for creating or updating a session
export default function SessionFormPage() {
    const { id } = useParams<{ id: string }>()
    const sessionId = Number(id)
    const isEditing = id !== undefined

    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const sessionQuery = useQuery<SessionDetails, Error>({
        queryKey: ['sessions', sessionId],
        queryFn: () => SessionService.getSession(sessionId),
        enabled: isEditing,
    })

    //Refreshes cached data after a successful create or update
    function handleSuccess() {
        queryClient.invalidateQueries({ queryKey: ['sessions'] })
        queryClient.invalidateQueries({ queryKey: ['groups'] })
        navigate('/sessions')
    }

    return (
        <div className="row justify-content-center py-4">
            <div className="col-md-8 col-lg-6">
                <BackLink />

                {sessionQuery.isLoading && (
                    <LoadingSpinner text="Loading form..." />
                )}

                {sessionQuery.error && (
                    <ErrorAlert
                        error={sessionQuery.error}
                        onRetry={sessionQuery.refetch}
                    />
                )}

                {!sessionQuery.error && (!isEditing || sessionQuery.data) && (
                    <SessionForm
                        key={id ?? 'new'}
                        session={sessionQuery.data}
                        onSuccess={handleSuccess}
                    />
                )}
            </div>
        </div>
    )
}