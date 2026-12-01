import { ShieldCheck, Target, Eye } from 'lucide-react'

export default function About() {
  return (
    <section id="about" className="section bg-slate-50">
      <div className="container-x grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-14">
        <div>
          <span className="eyebrow">About Flood Flow</span>
          <h2 className="section-title">A shared picture of flooding in Lipa City</h2>
          <p className="section-lead">
            Flood Flow brings together flood susceptibility data, official CDRRMO advisories, and verified community reports in one
            easy-to-read map. It helps residents plan safer routes and helps responders see where help is needed.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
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
          <div className="flex items-center gap-4 rounded-2xl border border-teal-200 bg-white p-4 shadow-sm sm:col-span-2">
            <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-navy-900"><ShieldCheck className="h-6 w-6 text-teal-400" /></span>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Supported by</p>
              <p className="font-display font-semibold text-navy-900">CDRRMO Lipa City</p>
              <p className="text-xs text-slate-500">City Disaster Risk Reduction and Management Office</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
