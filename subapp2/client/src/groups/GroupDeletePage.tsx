import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as GroupService from '../services/GroupService'
import type { GroupDetails } from '../types/group'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import DeleteConfirmCard from '../components/DeleteConfirmCard'

// Confirmation page before a group is deleted, like Group/Delete in Subapp 1.
// The Delete buttons on the group pages link here (/groups/:id/delete).
export default function GroupDeletePage() {
    const { id } = useParams<{ id: string }>()
    const groupId = Number(id)
    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const { data: group, isLoading, error, refetch } = useQuery<GroupDetails, Error>({
        queryKey: ['groups', groupId],
        queryFn: () => GroupService.getGroup(groupId),
        enabled: !!id,
    })

    // Same pattern as SessionDeletePage: mark the cached data as outdated and go back to the list
    const deleteMutation = useMutation({
        mutationFn: () => GroupService.deleteGroup(groupId),
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ['groups'], refetchType: 'none' })
            queryClient.invalidateQueries({ queryKey: ['sessions'], refetchType: 'none' })
            queryClient.invalidateQueries({ queryKey: ['students'], refetchType: 'none' })
            navigate('/groups')
        },
    })

    return (
        <div className="row justify-content-center py-4">
            <div className="col-md-8 col-lg-6">
                {isLoading && <LoadingSpinner text="Loading group..." />}
                {error && <ErrorAlert error={error} onRetry={refetch} />}

                {group && (
                    <DeleteConfirmCard
                        title="Delete group"
                        question="Are you sure you want to delete this group?"
                        warning={group.memberCount > 0
                            ? `This group has ${group.memberCount} member(s). They will be removed from the group, but the students will not be deleted.`
                            : undefined}
                        isPending={deleteMutation.isPending}
                        error={deleteMutation.error}
                        onConfirm={() => deleteMutation.mutate()}
                    >
                        <dl className="row g-0 mb-4 detail-list">
                            <dt className="col-5 col-sm-4 eyebrow">Name</dt>
                            <dd className="col-7 col-sm-8">{group.name}</dd>

                            <dt className="col-5 col-sm-4 eyebrow">Course session</dt>
                            <dd className="col-7 col-sm-8">{group.courseSessionName}</dd>

                            <dt className="col-5 col-sm-4 eyebrow">Members</dt>
                            <dd className="col-7 col-sm-8">{group.memberCount}</dd>
                        </dl>
                    </DeleteConfirmCard>
                )}
            </div>
        </div>
    )
}