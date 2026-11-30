import { Link } from 'react-router-dom'
import type { Session } from '../types/session'

interface SessionCardProps {
    session: Session
    groupCount: number
    onShowCode: (session: Session) => void
}

// One session card on the teacher home page, translated from the _SessionCard.cshtml partial in Subapp 1
export default function SessionCard({ session, groupCount, onShowCode }: SessionCardProps) {
    return (
        <article className="session-card h-100 position-relative">
            <div className="d-flex justify-content-between align-items-start gap-2">
                <h3 className="h5 mb-0">{session.name}</h3>
                <button type="button" className="btn btn-sm session-fullscreen-btn flex-shrink-0"
                    onClick={() => onShowCode(session)}
                    aria-label="Show join code in full screen">
                    <i className="bi bi-fullscreen" aria-hidden="true"></i>
                </button>
            </div>
            <p className="session-code mt-3">{session.joinCode}</p>

            {/* Stretched link makes the whole card clickable */}
            <Link to={`/sessions/${session.id}`} className="stretched-link">
                <span className="visually-hidden">Open session {session.name}</span>
            </Link>

            <span className="stat-pill">{groupCount} / {session.maxGroups} groups</span>
        </article>
    )
}