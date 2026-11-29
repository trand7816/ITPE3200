import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Student } from '../types/student'

interface StudentTableProps { students: Student[] }

// Shows students in a table, like in subapp1
// TODO: add the Groups column when StudentDto gets a group count.
export default function StudentTable({ students }: StudentTableProps) {
    return (
        <div className="table-card">
            <Table responsive className="align-middle">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Groups</th>
                        <th className="text-end">Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map(student => (
                        <tr key={student.id}>
                            <td>
                                <Link to={`/students/${student.id}`}>{student.name}</Link>
                            </td>
                            <td>Groups will be here</td>
                            <td className="col-fit">
                                <div className="d-flex justify-content-end gap-1">
                                    {/* TODO: edit page (task 18) and delete (task 19) */}
                                    <Link to={`/students/${student.id}/edit`} className="btn btn-sm btn-outline-secondary"
                                        aria-label={`Edit ${student.name}`} title="Edit student">
                                        <i className="bi bi-pencil" aria-hidden="true"></i>
                                    </Link>
                                    <Link to={`/students/${student.id}/delete`} className="btn btn-sm btn-outline-danger"
                                        aria-label={`Delete ${student.name}`} title="Delete student">
                                        <i className="bi bi-trash3" aria-hidden="true"></i>
                                    </Link>
                                </div>
                            </td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}