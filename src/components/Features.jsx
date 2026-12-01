import { Layers, Construction, BadgeCheck, Users } from 'lucide-react'

const FEATURES = [
  { icon: Layers, title: 'Color-coded Flood Zones', text: 'See low, medium, and high susceptibility areas across Lipa City at a glance.', accent: 'from-blue-500 to-teal-500' },
  { icon: Construction, title: 'Real-time Road Blockages', text: 'Check closed and partially passable roads before you travel, updated as reports arrive.', accent: 'from-amber-500 to-orange-500' },
  { icon: BadgeCheck, title: 'Official Verification System', text: 'Every community report is reviewed by CDRRMO personnel before it is marked as verified.', accent: 'from-teal-500 to-emerald-500' },
  { icon: Users, title: 'Community Reports', text: 'Residents submit photos and water levels so neighbors know what is happening on the ground.', accent: 'from-navy-600 to-teal-500' },
]

export default function Features() {
  return (
    <section id="features" className="section bg-white">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">Key Features</span>
          <h2 className="section-title">Built for safer decisions during heavy rain</h2>
          <p className="section-lead">Official information and on-the-ground reports, together in one place.</p>
        </div>
        <div className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map(({ icon: Icon, title, text, accent }) => (
            <article key={title} className="card card-hover group relative overflow-hidden p-6">
              <div className={`absolute inset-x-0 top-0 h-1 bg-gradient-to-r ${accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`} />
              <span className="grid h-12 w-12 place-items-center rounded-xl bg-navy-900 text-teal-400 shadow-soft transition-transform duration-300 group-hover:scale-105">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-5 text-lg font-semibold">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">{text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
