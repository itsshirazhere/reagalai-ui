import { Navigate, Route, Routes } from 'react-router-dom'
import { GoogleOAuthProvider } from '@react-oauth/google'
import AppLayout from './components/layout/AppLayout'
import RequireAuth from './components/auth/RequireAuth'
import Landing from './pages/Landing'
import Login from './pages/Login'
import Register from './pages/Register'
import Projects from './pages/Projects'
import ProjectWorkspace from './pages/ProjectWorkspace'
import Leads from './pages/Leads'
import Pipeline from './pages/Pipeline'
import Settings from './pages/Settings'

const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID ?? ''

export default function App() {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/app" element={<Navigate to="/app/projects" replace />} />
        <Route
          path="/app/*"
          element={
            <RequireAuth>
              <AppLayout>
                <Routes>
                  <Route path="projects"   element={<Projects />} />
                  <Route path="workspace"  element={<ProjectWorkspace />} />
                  <Route path="leads"      element={<Leads />} />
                  <Route path="pipeline"   element={<Pipeline />} />
                  <Route path="settings"   element={<Settings />} />
                  <Route path="*"          element={<Navigate to="projects" replace />} />
                </Routes>
              </AppLayout>
            </RequireAuth>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </GoogleOAuthProvider>
  )
}
