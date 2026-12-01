import { Phone, Mail, MapPin, Siren } from 'lucide-react'
import { Link } from 'react-router-dom'
import Logo from './Logo'

const NAV = [
  ['/map', 'Live Map'], ['/map', 'Official Alerts'], ['/reports', 'Community Reports'], ['/submit', 'Submit Report'], ['/', 'About'],
]

export default function Footer() {
  return (
    <footer className="bg-navy-950 pb-28 text-slate-400 md:pb-0">
      {/* emergency strip */}
      <div className="border-b border-white/10 bg-navy-900">
        <div className="container-x flex flex-col items-start justify-between gap-4 py-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <span className="grid h-11 w-11 place-items-center rounded-xl bg-red-500/15 text-red-400"><Siren className="h-5 w-5" /></span>
            <div>
              <p className="text-xs uppercase tracking-wider text-slate-400">In an emergency</p>
              <p className="font-display text-lg font-semibold text-white">National Emergency Hotline: <a href="tel:911" className="text-teal-400 hover:underline">911</a></p>
            </div>
          </div>
          <div className="text-sm">
            <span className="text-slate-400">CDRRMO Lipa City hotline: </span>
            <span className="font-semibold text-white">(043) XXX-XXXX</span> <span className="placeholder-tag ml-1">Placeholder</span>
          </div>
        </div>
      </div>

      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <Logo dark />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Flood monitoring and community reporting for Lipa City, Batangas. Stay informed, stay safe.
          </p>
          <p className="mt-6 inline-flex items-center gap-2 rounded-full border border-teal-400/30 bg-teal-400/10 px-3 py-1.5 text-xs font-semibold text-teal-300">
            In partnership with CDRRMO Lipa City
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm">
            {NAV.map(([href, label]) => (
              <li key={label}><Link to={href} className="transition hover:text-teal-300">{label}</Link></li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="text-sm font-semibold text-white">Contact <span className="placeholder-tag ml-1 align-middle">Placeholder</span></h3>
          <ul className="mt-4 space-y-3 text-sm">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> CDRRMO Office, [address to be confirmed], Lipa City, Batangas</li>
            <li className="flex gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> (043) XXX-XXXX</li>
            <li className="flex gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" /> contact@[domain-to-be-confirmed]</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-6 text-xs sm:flex-row">
          <p>© {new Date().getFullYear()} Flood Flow · Lipa City</p>
          <div className="flex gap-5">
            <Link to="/privacy" className="hover:text-teal-300">Privacy Policy</Link>
            <Link to="/terms" className="hover:text-teal-300">Terms of Use</Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
