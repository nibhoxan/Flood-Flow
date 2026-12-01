import { useEffect, useState } from 'react'
import { Send } from 'lucide-react'

// Mobile-only floating action button. Hides while the submit form is on screen.
export default function FloatingReportButton() {
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const el = document.getElementById('submit')
    if (!el) return
    const obs = new IntersectionObserver(([e]) => setHidden(e.isIntersecting), { threshold: 0.2 })
    obs.observe(el)
    return () => obs.disconnect()
  }, [])

  return (
    <a
      href="#submit"
      className={`fixed inset-x-4 bottom-4 z-40 flex items-center justify-center gap-2 rounded-2xl bg-teal-500 px-5 py-4 text-sm font-semibold text-navy-900 shadow-glow transition-all duration-300 md:hidden ${hidden ? 'pointer-events-none translate-y-24 opacity-0' : ''}`}
    >
      <Send className="h-4 w-4" /> Submit Report
    </a>
  )
}
