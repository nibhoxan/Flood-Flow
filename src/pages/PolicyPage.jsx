// Placeholder legal pages. Replace with text approved by CDRRMO Lipa City / the city legal office.
const CONTENT = {
  privacy: {
    title: 'Privacy Policy',
    body: [
      'Flood Flow collects the details you enter when you register (name and email) and the reports you submit (location, description, severity and photo).',
      'Report details are shared with CDRRMO Lipa City for verification. Approved reports are shown publicly without your name or contact details.',
      'Data is stored securely in the Flood Flow database (Supabase). Photos you upload are public once a report is approved or shared with CDRRMO reviewers.',
    ],
  },
  terms: {
    title: 'Terms of Use',
    body: [
      'Submit only truthful reports and photos you took yourself. Do not put yourself at risk to take a photo.',
      'Flood Flow information supports, but does not replace, official advisories. Always follow instructions from CDRRMO Lipa City and emergency responders.',
      'Reports may be rejected or removed if they are inaccurate, duplicated or inappropriate.',
    ],
  },
}

export default function PolicyPage({ kind }) {
  const c = CONTENT[kind]
  return (
    <section className="bg-slate-50 py-12 sm:py-16">
      <div className="container-x max-w-3xl">
        <span className="placeholder-tag">Placeholder text</span>
        <h1 className="mt-3 text-3xl font-bold">{c.title}</h1>
        <div className="mt-6 space-y-4 leading-relaxed text-slate-700">
          {c.body.map((p) => <p key={p}>{p}</p>)}
        </div>
      </div>
    </section>
  )
}
