import { Routes, Route, Navigate } from 'react-router-dom'
import Welcome from './pages/Welcome.jsx'
import Onboarding from './pages/Onboarding.jsx'
import DashboardLayout from './layouts/DashboardLayout.jsx'
import Home from './pages/Home.jsx'
import Speaking from './pages/Speaking.jsx'
import Interview from './pages/Interview.jsx'
import GD from './pages/GD.jsx'
import JAM from './pages/JAM.jsx'
import Speech from './pages/Speech.jsx'
import Writing from './pages/Writing.jsx'
import Progress from './pages/Progress.jsx'
import History from './pages/History.jsx'
import Profile from './pages/Profile.jsx'
import Settings from './pages/Settings.jsx'
import { useUser } from './context/UserContext.jsx'

function RequireOnboarding({ children }) {
  const { user } = useUser()
  if (!user.onboardingComplete) return <Navigate to="/onboarding" replace />
  return children
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Welcome />} />
      <Route path="/onboarding" element={<Onboarding />} />
      <Route
        path="/app"
        element={
          <RequireOnboarding>
            <DashboardLayout />
          </RequireOnboarding>
        }
      >
        <Route index element={<Home />} />
        <Route path="speaking" element={<Speaking />} />
        <Route path="interview" element={<Interview />} />
        <Route path="gd" element={<GD />} />
        <Route path="jam" element={<JAM />} />
        <Route path="speech" element={<Speech />} />
        <Route path="writing" element={<Writing />} />
        <Route path="progress" element={<Progress />} />
        <Route path="history" element={<History />} />
        <Route path="profile" element={<Profile />} />
        <Route path="settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
