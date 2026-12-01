import { Map, BellRing, Camera, HeartHandshake } from 'lucide-react'

const STEPS = [
  { icon: Map, title: 'Check the live map', text: 'Open the flood map to see susceptibility zones near you.' },
  { icon: BellRing, title: 'See official alerts & road closures', text: 'Review CDRRMO advisories and roads to avoid.' },
  { icon: Camera, title: 'Submit a flood report with photo', text: 'Share the location, water level, and a photo.' },
  { icon: HeartHandshake, title: 'Help keep the community safe', text: 'Verified reports guide neighbors and responders.' },
]

export default function HowItWorks() {
  return (
    <section id="how" className="section bg-slate-50">
      <div className="container-x">
        <div className="mx-auto max-w-2xl text-center">
          <span className="eyebrow">How It Works</span>
          <h2 className="section-title">Four simple steps</h2>
        </div>
        <ol className="relative mt-14 grid gap-10 md:grid-cols-4 md:gap-6">
          <div className="absolute left-[12.5%] right-[12.5%] top-8 hidden h-0.5 bg-gradient-to-r from-teal-200 via-teal-400 to-teal-200 md:block" aria-hidden="true" />
          {STEPS.map(({ icon: Icon, title, text }, i) => (
            <li key={title} className="group relative flex gap-4 md:flex-col md:items-center md:text-center">
              <div className="relative shrink-0">
                <span className="grid h-16 w-16 place-items-center rounded-2xl border border-slate-200 bg-white text-navy-900 shadow-soft transition duration-300 group-hover:-translate-y-1 group-hover:border-teal-300 group-hover:text-teal-600">
                  <Icon className="h-7 w-7" />
                </span>
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-teal-500 text-xs font-bold text-navy-900 ring-4 ring-slate-50">{i + 1}</span>
              </div>
              <div>
                <h3 className="text-base font-semibold md:mt-5">{title}</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600">{text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
