import { ShieldCheck, Target, Eye } from 'lucide-react'
import { LogoMark } from './Logo'

// Placeholder team. Replace names, roles and photos with the real team.
const TEAM = [
  { name: 'Team Member', role: 'Project Lead', initials: 'TM', hue: 'from-navy-700 to-navy-900' },
  { name: 'Team Member', role: 'Lead Developer', initials: 'TM', hue: 'from-teal-500 to-teal-700' },
  { name: 'Team Member', role: 'UI/UX Designer', initials: 'TM', hue: 'from-navy-600 to-teal-600' },
  { name: 'Team Member', role: 'Data & GIS Analyst', initials: 'TM', hue: 'from-sky-600 to-navy-800' },
]

export default function About() {
  return (
    <section id="about" className="section bg-slate-50">
      <div className="container-x grid gap-14 lg:grid-cols-2 lg:items-center">
        <div>
          <span className="eyebrow">About Flood Flow</span>
          <h2 className="section-title">A shared picture of flooding in Lipa City</h2>
          <p className="section-lead">
            Flood Flow brings together flood susceptibility data, official CDRRMO advisories, and verified community reports in one
            easy-to-read map. It helps residents plan safer routes and helps responders see where help is needed.
          </p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <div className="card p-5">
              <Target className="h-5 w-5 text-teal-600" />
              <h3 className="mt-3 text-sm font-semibold">Mission</h3>
              <p className="mt-1 text-sm text-slate-600">Give every resident timely, trustworthy flood information.</p>
            </div>
            <div className="card p-5">
              <Eye className="h-5 w-5 text-teal-600" />
              <h3 className="mt-3 text-sm font-semibold">Vision</h3>
              <p className="mt-1 text-sm text-slate-600">A flood-resilient Lipa City where no one is caught unaware.</p>
            </div>
          </div>
          <div className="mt-8 flex items-center gap-4 rounded-2xl border border-teal-200 bg-white p-4 shadow-sm">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900"><ShieldCheck className="h-6 w-6 text-teal-400" /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Supported by</p>
              <p className="font-display font-semibold text-navy-900">CDRRMO Lipa City</p>
              <p className="text-xs text-slate-500">City Disaster Risk Reduction and Management Office</p>
            </div>
          </div>
        </div>

        <div>
          <div className="mb-4 flex items-center justify-between">
            <h3 className="flex items-center gap-2 text-lg font-semibold"><LogoMark className="h-7 w-7" /> The Team</h3>
            <span className="placeholder-tag">Placeholder</span>
          </div>
          <div className="grid grid-cols-2 gap-4">
            {TEAM.map((m, i) => (
              <article key={i} className="card card-hover p-5 text-center">
                <div className={`mx-auto grid h-20 w-20 place-items-center rounded-2xl bg-gradient-to-br ${m.hue} text-xl font-bold text-white shadow-soft`}>
                  <svg viewBox="0 0 40 40" className="h-12 w-12 opacity-80" aria-hidden="true">
                    <circle cx="20" cy="15" r="7" fill="#fff" fillOpacity=".85" />
                    <path d="M6 38c1.5-8 7-12 14-12s12.5 4 14 12" fill="#fff" fillOpacity=".85" />
                  </svg>
                </div>
                <h4 className="mt-4 text-sm font-semibold">{m.name}</h4>
                <p className="text-xs text-slate-500">{m.role}</p>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
