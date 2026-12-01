import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <section className="bg-slate-50 py-24 text-center">
      <p className="font-display text-5xl font-bold text-navy-900">404</p>
      <p className="mt-3 text-slate-600">We couldn't find that page.</p>
      <Link to="/" className="mt-6 inline-block rounded-xl bg-navy-900 px-5 py-3 text-sm font-semibold text-white">Back to home</Link>
    </section>
  )
}
