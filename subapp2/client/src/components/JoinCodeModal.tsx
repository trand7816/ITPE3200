import { Modal } from 'react-bootstrap'

interface JoinCodeModalProps {
    show: boolean
    onHide: () => void
    sessionName: string
    joinCode: string
}

// Shows the join code in full screen, so the teacher can show it on the projector.
// Same content as the fullscreen modal in Subapp 1, made with React-Bootstrap's Modal.
export default function JoinCodeModal({ show, onHide, sessionName, joinCode }: JoinCodeModalProps) {
    return (
        <Modal show={show} onHide={onHide} fullscreen contentClassName="code-modal"
            aria-labelledby="join-code-modal-title">
            <Modal.Header closeButton className="border-0">
                <Modal.Title as="h2" id="join-code-modal-title" className="fs-5">{sessionName}</Modal.Title>
            </Modal.Header>
            <Modal.Body className="d-flex flex-column justify-content-center align-items-center text-center">
                <p className="fs-3">Join {sessionName} with this code:</p>
                <p className="code-modal-code">{joinCode}</p>
            </Modal.Body>
        </Modal>
    )
}