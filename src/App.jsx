import { HashRouter, Routes, Route } from 'react-router-dom'
import { StoreProvider } from './context/StoreContext'
import { isConfigured } from './lib/supabase'
import SetupNeeded from './components/SetupNeeded'
import PublicLayout from './layouts/PublicLayout'
import AdminLayout from './layouts/AdminLayout'
import ProtectedRoute from './components/ProtectedRoute'
import HomePage from './pages/HomePage'
import MapPage from './pages/MapPage'
import CommunityReportsPage from './pages/CommunityReportsPage'
import SubmitReportPage from './pages/SubmitReportPage'
import MyReportsPage from './pages/MyReportsPage'
import AuthPage from './pages/AuthPage'
import NotFound from './pages/NotFound'
import PolicyPage from './pages/PolicyPage'
import AdminOverview from './pages/admin/AdminOverview'
import AdminReports from './pages/admin/AdminReports'
import AdminAlerts from './pages/admin/AdminAlerts'
import AdminClosures from './pages/admin/AdminClosures'
import AdminUsers from './pages/admin/AdminUsers'
import AdminSettings from './pages/admin/AdminSettings'
import AdminNotifications from './pages/admin/AdminNotifications'

export default function App() {
  if (!isConfigured) return <SetupNeeded />
  return (
    <StoreProvider>
      <HashRouter>
        <Routes>
          <Route element={<PublicLayout />}>
            <Route index element={<HomePage />} />
            <Route path="map" element={<MapPage />} />
            <Route path="reports" element={<CommunityReportsPage />} />
            <Route path="login" element={<AuthPage mode="login" />} />
            <Route path="register" element={<AuthPage mode="register" />} />
            <Route path="submit" element={<ProtectedRoute><SubmitReportPage /></ProtectedRoute>} />
            <Route path="my-reports" element={<ProtectedRoute><MyReportsPage /></ProtectedRoute>} />
            <Route path="privacy" element={<PolicyPage kind="privacy" />} />
            <Route path="terms" element={<PolicyPage kind="terms" />} />
            <Route path="*" element={<NotFound />} />
          </Route>
          <Route path="admin" element={<ProtectedRoute role="admin"><AdminLayout /></ProtectedRoute>}>
            <Route index element={<AdminOverview />} />
            <Route path="reports" element={<AdminReports />} />
            <Route path="alerts" element={<AdminAlerts />} />
            <Route path="closures" element={<AdminClosures />} />
            <Route path="users" element={<AdminUsers />} />
            <Route path="settings" element={<AdminSettings />} />
            <Route path="notifications" element={<AdminNotifications />} />
          </Route>
        </Routes>
      </HashRouter>
    </StoreProvider>
  )
}
