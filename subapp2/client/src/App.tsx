import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { Route, Routes } from 'react-router-dom'
import { Container } from 'react-bootstrap'
import { HomeRedirect } from './components/HomeRedirect'
import { NavMenu } from './components/NavMenu'
import { ProtectedRoute } from './components/ProtectedRoute'
import { AuthProvider } from './contexts/AuthProvider.tsx'
import SessionListPage from './sessions/SessionListPage'
import SessionDetailsPage from './sessions/SessionDetailsPage'
import SessionFormPage from './sessions/SessionFormPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterPage } from './pages/RegisterPage'
import { NotFoundPage } from './pages/NotFoundPage'
import StudentListPage from './students/StudentListPage'
import StudentDetailsPage from './students/StudentDetailsPage'
import StudentFormPage from './students/StudentFormPage'
import GroupDetailsPage from './groups/GroupDetailsPage'
import GroupListPage from './groups/GroupListPage'
import GroupDeletePage from './groups/GroupDeletePage'
import SessionDeletePage from './sessions/SessionDeletePage'
import StudentDeletePage from './students/StudentDeletePage'
import StudentHomePage from './home/StudentHomePage'
import GroupFormPage from './groups/GroupFormPage'
import JoinPage from './join/JoinPage'
import GroupLeavePage from './groups/GroupLeavePage'
import TeacherHomePage from './home/TeacherHomePage.tsx'

const queryClient = new QueryClient()

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <NavMenu />

        <Container as="main">
          <Routes>
            <Route path="/" element={<HomeRedirect />} />
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />

            {/* Teacher pages */}
            <Route element={<ProtectedRoute role="Teacher" />}>
              <Route path="/teacher" element={<TeacherHomePage />} />

              <Route path="/groups" element={<GroupListPage />} />
              <Route path="/groups/new" element={<GroupFormPage />} />
              <Route path="/groups/:id/edit" element={<GroupFormPage />} />
              <Route path="/groups/:id/delete" element={<GroupDeletePage />} />

              <Route path="/sessions" element={<SessionListPage />} />
              <Route path="/sessions/new" element={<SessionFormPage />} />
              <Route path="/sessions/:id" element={<SessionDetailsPage />} />
              <Route path="/sessions/:id/edit" element={<SessionFormPage />} />
              <Route path="/sessions/:id/delete" element={<SessionDeletePage />} />

              <Route path="/students" element={<StudentListPage />} />
              <Route path="/students/new" element={<StudentFormPage />} />
              <Route path="/students/:id" element={<StudentDetailsPage />} />
              <Route path="/students/:id/edit" element={<StudentFormPage />} />
              <Route path="/students/:id/delete" element={<StudentDeletePage />} />
            </Route>

            {/* Student pages */}
            <Route element={<ProtectedRoute role="Student" />}>
              <Route path="/student" element={<StudentHomePage />} />
              <Route path="/join" element={<JoinPage />} />
              <Route path="/groups/:id/leave" element={<GroupLeavePage />} />
            </Route>

            {/* Pages for all logged-in users */}
            <Route element={<ProtectedRoute />}>
              <Route path="/groups/:id" element={<GroupDetailsPage />} />
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </Container>
      </AuthProvider>
    </QueryClientProvider>
  )
}

export default App