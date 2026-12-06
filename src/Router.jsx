import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import App from './App'
import Auth from './pages/Auth'
import Jobs from './pages/Jobs'
import Dashboard from './pages/Dashboard'
import ClientDashboard from './pages/ClientDashboard'
import Profile from './pages/Profile'
import SavedJobs from './pages/SavedJobs'
import FreelancerProfile from './pages/FreelancerProfile'
import Messages from './pages/Messages'

function Router() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/auth" element={<Auth />} />
        <Route path="/login" element={<Navigate to="/auth" replace />} />

        <Route path="/jobs" element={<Jobs />} />
        <Route path="/saved-jobs" element={<SavedJobs />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/client-dashboard" element={<ClientDashboard />} />
        <Route path="/profile" element={<Profile />} />

        {/* Public Freelancer Profile */}
        <Route path="/freelancer/:id" element={<FreelancerProfile />} />

        {/* Messaging System */}
        <Route path="/messages" element={<Messages />} />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default Router
