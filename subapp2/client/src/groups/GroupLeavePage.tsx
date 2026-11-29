import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as GroupService from '../services/GroupService'
import type { GroupDetails } from '../types/group'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import DeleteConfirmCard from '../components/DeleteConfirmCard'
import { leaveGroup } from '../services/joinService'

// Confirmation page before a student leaves a group, translated from Group/Leave.cshtml in Subapp 1.
// Uses the shared DeleteConfirmCard, so it looks like the delete pages.
export default function GroupLeavePage() {
    const { id } = useParams<{ id: string }>()
    const groupId = Number(id)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: group, isLoading, error, refetch } = useQuery<GroupDetails, Error>({
        queryKey: ['groups', groupId],
        queryFn: () => GroupService.getGroup(groupId),
        enabled: !!id,
    })

    // Removes the logged-in student from the group, then back to the home page (like LeaveConfirmed in Subapp 1)
    const leaveMutation = useMutation({
        mutationFn: () => leaveGroup(groupId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'] })
            navigate('/student')
        },
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-md-8 col-lg-6">
                {isLoading && <LoadingSpinner text="Loading group..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {group && (
                        <DeleteConfirmCard
                            title="Leave group"
                            question={`Are you sure you want to leave ${group.name}?`}
                            warning={`You will lose your place in ${group.name} (${group.courseSessionName}). You can join the session again with the join code.`}
                            isPending={leaveMutation.isPending}
                            error={leaveMutation.error}
                            onConfirm={() => leaveMutation.mutate()}
                            confirmText="Leave group"
                            pendingText="Leaving..."
                        >
                            {null}
                        </DeleteConfirmCard>
                    )}
            </div>
        </div>
    )
}