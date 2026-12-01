import { Link, useLocation } from 'react-router-dom'
import { Send } from 'lucide-react'

// Mobile-only floating action button. Hidden on the Submit Report page itself.
export default function FloatingReportButton() {
  const { pathname } = useLocation()
  if (pathname === '/submit') return null
  return (
    <Link
      to="/submit"
      className="fixed inset-x-4 bottom-4 z-40 flex items-center justify-center gap-2 rounded-2xl bg-teal-500 px-5 py-4 text-sm font-semibold text-navy-900 shadow-glow transition md:hidden"
      style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
    >
      <Send className="h-4 w-4" /> Submit Report
    </Link>
  )
}
