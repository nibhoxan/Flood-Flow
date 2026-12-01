import { Navigate, useLocation } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

// role="user": any signed-in account. role="admin": admins only.
export default function ProtectedRoute({ role = 'user', children }) {
  const { user, ready, session } = useStore()
  const location = useLocation()
  if (!ready || (session && !user)) return <div className="grid min-h-[50vh] place-items-center text-sm text-slate-500">Loading…</div>
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (role === 'admin' && user.role !== 'admin') return <Navigate to="/" replace state={{ denied: true }} />
  return children
}
