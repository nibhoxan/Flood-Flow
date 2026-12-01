import { useEffect, useState } from 'react'
import { Menu, X, Send } from 'lucide-react'
import Logo from './Logo'

const LINKS = [
  { href: '#home', label: 'Home' },
  { href: '#map', label: 'Live Map' },
  { href: '#reports', label: 'Reports' },
  { href: '#alerts', label: 'Alerts' },
  { href: '#submit', label: 'Submit Report' },
  { href: '#about', label: 'About' },
]

export default function Navbar() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [active, setActive] = useState('#home')

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })

    const ids = LINKS.map((l) => l.href.slice(1))
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(`#${e.target.id}`)),
      { rootMargin: '-45% 0px -50% 0px' },
    )
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el) })
    return () => { window.removeEventListener('scroll', onScroll); obs.disconnect() }
  }, [])

  return (
    <header className={`sticky top-0 z-50 transition-all duration-300 ${scrolled ? 'border-b border-slate-200/80 bg-white/85 shadow-sm backdrop-blur-xl' : 'bg-white/60 backdrop-blur-md'}`}>
      <div className="h-1 w-full bg-gradient-to-r from-navy-900 via-teal-500 to-navy-900" />
      <nav className="container-x flex h-16 items-center justify-between" aria-label="Main">
        <Logo />

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a
                href={l.href}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition-colors ${active === l.href ? 'text-navy-900' : 'text-slate-500 hover:text-navy-900'}`}
              >
                {l.label}
                <span className={`mx-auto mt-0.5 block h-0.5 rounded-full bg-teal-500 transition-all duration-300 ${active === l.href ? 'w-5' : 'w-0'}`} />
              </a>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-2">
          <a href="#submit" className="hidden items-center gap-2 rounded-xl bg-navy-900 px-4 py-2.5 text-sm font-semibold text-white shadow-soft transition hover:-translate-y-0.5 hover:bg-navy-800 sm:inline-flex">
            <Send className="h-4 w-4 text-teal-400" /> Submit Flood Report
          </a>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-navy-900 lg:hidden"
            aria-expanded={open}
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      <div className={`overflow-hidden border-t border-slate-200 bg-white transition-[max-height] duration-300 lg:hidden ${open ? 'max-h-96' : 'max-h-0 border-t-0'}`}>
        <ul className="container-x grid gap-1 py-3">
          {LINKS.map((l) => (
            <li key={l.href}>
              <a href={l.href} onClick={() => setOpen(false)} className={`block rounded-lg px-3 py-2.5 text-sm font-medium ${active === l.href ? 'bg-teal-50 text-navy-900' : 'text-slate-600 hover:bg-slate-50'}`}>
                {l.label}
              </a>
            </li>
          ))}
        </ul>
      </div>
    </header>
  )
}
