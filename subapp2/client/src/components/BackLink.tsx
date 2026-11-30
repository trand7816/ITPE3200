import { Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'

// Goes back to the previous page, like the cancel button from Demo-React-7.
export default function BackLink() {
    const navigate = useNavigate()

    return (
        <Button variant="link" onClick={() => navigate(-1)} className="p-0 mb-5 text-decoration-none">
             <i className="bi bi-arrow-left me-1" aria-hidden="true"></i>Back
        </Button>
    )
}