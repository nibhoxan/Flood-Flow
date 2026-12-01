import { Navigate, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

// role="user": any signed-in account. role="admin": admins only.
export default function ProtectedRoute({ role = 'user', children }) {
  const { user } = useStore()
  const location = useLocation()
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (role === 'admin' && user.role !== 'admin') return <Navigate to="/" replace state={{ denied: true }} />
  return children
}
