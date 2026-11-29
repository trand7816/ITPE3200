import { useState } from 'react'
import { useQuery } from '@tanstack/react-query'
import { Button, ButtonGroup, Form } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import * as GroupService from '../services/GroupService'
import * as SessionService from '../services/sessionService'
import type { Group } from '../types/group'
import type { Session } from '../types/session'
import { LoadingSpinner } from '../components/LoadingSpinner'
import { ErrorAlert } from '../components/ErrorAlert'
import { EmptyState } from '../components/EmptyState'
import GroupTable from './GroupTable'
import GroupGrid from './GroupGrid'

// Lists all groups with search and session filter
// The filters are sent to the API (GET /api/group?search=&sessionId=).
// The search field is like Demo-React-4, but the filtering is done by the server.
export default function GroupListPage() {
    const [showTable, setShowTable] = useState<boolean>(true)
    const [search, setSearch] = useState<string>('')
    const [sessionId, setSessionId] = useState<number | undefined>(undefined)

    // The filters are part of the query key, so the list is fetched again when they change
    const { data: groups = [], isLoading, error, refetch } = useQuery<Group[], Error>({
        queryKey: ['groups', { search, sessionId }],
        queryFn: () => GroupService.getGroups({ search: search.trim() || undefined, sessionId }),
    })

    // Sessions for the filter dropdown
    const { data: sessions = [] } = useQuery<Session[], Error>({
        queryKey: ['sessions'],
        queryFn: SessionService.getSessions,
    })

    const isFiltered = search.trim() !== '' || sessionId !== undefined

    return (
        <div className="col-xl-11 mx-auto py-4">
            <header className="d-flex justify-content-between align-items-start flex-wrap gap-3 mb-4">
                <div>
                    <p className="eyebrow mb-1">Overview</p>
                    <h1 className="h3 mb-2">Groups</h1>
                    <p className="mb-2">All groups across all your sessions</p>
                    <span className="stat-pill me-2">
                        {groups.length} {groups.length === 1 ? 'group' : 'groups'}
                    </span>
                    <span className="stat-pill">
                        {sessions.length} {sessions.length === 1 ? 'session' : 'sessions'}
                    </span>
                </div>
                {/* TODO: form page from task 18 */}
                <Link to="/groups/new" className="btn btn-primary">Create group</Link>
            </header>

            {/* Search and session filter */}
            <div className="row g-2 mb-4 align-items-end">
                <div className="col-md">
                    <Form.Label htmlFor="group-search">Search</Form.Label>
                    <Form.Control id="group-search" value={search} placeholder="Group or course session name"
                        onChange={e => setSearch(e.target.value)} />
                </div>
                <div className="col-md-4">
                    <Form.Label htmlFor="group-session">Course session</Form.Label>
                    <Form.Select id="group-session" value={sessionId ?? ''}
                        onChange={e => setSessionId(e.target.value ? Number(e.target.value) : undefined)}>
                        <option value="">All course sessions</option>
                        {sessions.map(session => (
                            <option key={session.id} value={session.id}>{session.name}</option>
                        ))}
                    </Form.Select>
                </div>
                <div className="col-md-auto d-flex gap-2">
                    <Button variant="outline-secondary" onClick={() => { setSearch(''); setSessionId(undefined) }}>
                        Clear
                    </Button>
                    <ButtonGroup aria-label="Choose view">
                        <Button variant="outline-secondary" active={showTable}
                            onClick={() => setShowTable(true)} aria-label="Table view" title="Table view">
                            <i className="bi bi-list-ul" aria-hidden="true"></i>
                        </Button>
                        <Button variant="outline-secondary" active={!showTable}
                            onClick={() => setShowTable(false)} aria-label="Grid view" title="Grid view">
                            <i className="bi bi-grid" aria-hidden="true"></i>
                        </Button>
                    </ButtonGroup>
                </div>
            </div>


            {/* Conditional rendering (Demo-React-4): show loading, error, empty, table or grid */}
            {isLoading && <LoadingSpinner text="Loading groups..." />}
            {error && <ErrorAlert error={error} onRetry={refetch} />}
            {!isLoading && !error && groups.length === 0 && (
                <EmptyState message={isFiltered ? 'No groups match your search.' : 'No groups have been created yet.'} />
            )}
            {groups.length > 0 && (showTable
                ? <GroupTable groups={groups} />
                : <GroupGrid groups={groups} />)}
        </div>
    )
}