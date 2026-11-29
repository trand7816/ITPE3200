import { Table } from 'react-bootstrap'
import { Link } from 'react-router-dom'
import type { Student } from '../types/student'

interface StudentTableProps { students : Student[]}

// Shows students in a table, like in subapp1
// TODO: add the Groups column when StudentDto gets a group count,
// and Edit/Delete buttons when tasks 18 and 19 are done.
export default function StudentTable({ students } : StudentTableProps) {
    return (
        <div className="table-card">
            <Table responsive className="align-middle">
                <thead>
                    <tr>
                        <th>Name</th>
                        <th>Groups</th>
                        <th>Actions</th>
                    </tr>
                </thead>
                <tbody>
                    {students.map(student => (
                        <tr key={student.id}>
                            <td>
                                <Link to={`/students/${student.id}`}>{student.name}</Link></td>
                            <td></td>
                            <td></td>
                        </tr>
                    ))}
                </tbody>
            </Table>
        </div>
    )
}