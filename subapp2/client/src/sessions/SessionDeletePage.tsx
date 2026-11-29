import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as SessionService from '../services/sessionService'
import type { SessionDetails } from '../types/session'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import DeleteConfirmCard from '../components/DeleteConfirmCard'

// Confirmation page before a course session is deleted, like Session/Delete in Subapp 1.
// Uses the same query key as SessionDetailsPage, so the session is usually already cached.
export default function SessionDeletePage() {
    const { id } = useParams<{ id: string }>()
    const sessionId = Number(id)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: session, isLoading, error, refetch } = useQuery<SessionDetails, Error>({
        queryKey: ['sessions', sessionId],
        queryFn: () => SessionService.getSession(sessionId),
        enabled: !!id,
    })

    // useMutation and invalidateQueries, as in Demo-React-8.
    // refetchType 'none' marks the cached data as outdated without fetching it now,
    // so the deleted session is not requested again. The list pages fetch fresh data when they open.
    const deleteMutation = useMutation({
        mutationFn: () => SessionService.deleteSession(sessionId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['sessions'], refetchType: 'none' })
            queryClient.invalidateQueries({ queryKey: ['groups'], refetchType: 'none' })
            queryClient.invalidateQueries({ queryKey: ['students'], refetchType: 'none' })
            navigate('/sessions')
        },
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-md-8 col-lg-6">
                {isLoading && <LoadingSpinner text="Loading session..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {session && (
                    <DeleteConfirmCard
                        title="Delete session"
                        question="Are you sure you want to delete this session?"
                        warning="Deleting this session means all groups will be deleted as well."
                        isPending={deleteMutation.isPending}
                        error={deleteMutation.error}
                        onConfirm={() => deleteMutation.mutate()}
                    >
                        <dl className="row g-0 mb-4 detail-list">
                            <dt className="col-5 col-sm-4 eyebrow">Name</dt>
                            <dd className="col-7 col-sm-8">{session.name}</dd>

                            <dt className="col-5 col-sm-4 eyebrow">Join code</dt>
                            <dd className="col-7 col-sm-8">{session.joinCode}</dd>
                        </dl>
                    </DeleteConfirmCard>
                )}
            </div>
        </div>
    )
}