import { useQuery, useQueryClient } from '@tanstack/react-query'
import { useNavigate, useParams } from 'react-router-dom'
import * as GroupService from '../services/GroupService'
import * as SessionService from '../services/sessionService'
import type { GroupDetails } from '../types/group'
import type { Session } from '../types/session'
import GroupForm from '../components/GroupForm'
import BackLink from '../components/BackLink'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'

//Displays the form for creating or updating a group
export default function GroupFormPage() {
    const { id } = useParams<{ id: string }>()
    const groupId = Number(id)
    const isEditing = id !== undefined

    const navigate = useNavigate()
    const queryClient = useQueryClient()

    const groupQuery = useQuery<GroupDetails, Error>({
        queryKey: ['groups', groupId],
        queryFn: () => GroupService.getGroup(groupId),
        enabled: isEditing,
    })

    const sessionsQuery = useQuery<Session[], Error>({
        queryKey: ['sessions'],
        queryFn: SessionService.getSessions,
    })

    //Refreshes cached data after a successful create or update
    function handleSuccess() {
        queryClient.invalidateQueries({ queryKey: ['groups'] })
        queryClient.invalidateQueries({ queryKey: ['sessions'] })
        navigate('/groups')
    }

        return (
        <div className="row justify-content-center py-4">
            <div className="col-lg-8 col-xl-6">
                <BackLink />

                {(groupQuery.isLoading || sessionsQuery.isLoading) && (
                    <LoadingSpinner text="Loading form..." />
                )}

                {groupQuery.error && (
                    <ErrorAlert error={groupQuery.error} onRetry={groupQuery.refetch} />
                )}

                {sessionsQuery.error && (
                    <ErrorAlert error={sessionsQuery.error} onRetry={sessionsQuery.refetch} />
                )}

                {sessionsQuery.data && !sessionsQuery.error &&
                    !groupQuery.error && (!isEditing || groupQuery.data) && (
                    <GroupForm
                        key={id ?? 'new'}
                        group={groupQuery.data}
                        sessions={sessionsQuery.data}
                        onSuccess={handleSuccess}
                    />
                )}
            </div>
        </div>
    )
}
