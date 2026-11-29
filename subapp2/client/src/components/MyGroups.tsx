import { useQuery } from '@tanstack/react-query'
import { getMyGroups } from '../services/studentService'
import type { Group } from '../types/group'
import { LoadingSpinner } from './LoadingSpinner'
import { ErrorAlert } from './ErrorAlert'

// Displays the groups the logged-in student belongs to
export default function MyGroups() {
    const groupsQuery = useQuery<Group[], Error>({
        queryKey: ['myGroups'],
        queryFn: getMyGroups,
    })

    return (
        <div className="mb-4">
            <h2>My groups</h2>

            {groupsQuery.isLoading && (
                <LoadingSpinner text="Loading groups..." />
            )}

            {groupsQuery.error && (
                <ErrorAlert
                    error={groupsQuery.error}
                    onRetry={groupsQuery.refetch}
                />
            )}

            {groupsQuery.data?.length === 0 && (
                <p>You have not joined any groups yet.</p>
            )}

            {groupsQuery.data?.map(group => (
                <div className="card mb-3" key={group.id}>
                    <div className="card-body">
                        <h5 className="card-title">
                            {group.name || `Group ${group.id}`}
                        </h5>
                        <p>Session: {group.courseSessionName}</p>
                        <p>
                            Members: {group.memberCount} / {group.maxSize}
                        </p>
                    </div>
                </div>
            ))}
        </div>
    )
}