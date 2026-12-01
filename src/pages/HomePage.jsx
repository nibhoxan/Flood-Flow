import { Link } from 'react-router-dom'
import { Send, LogIn } from 'lucide-react'
import Hero from '../components/Hero'
import Features from '../components/Features'
import HowItWorks from '../components/HowItWorks'
import CommunityReports from '../components/CommunityReports'
import About from '../components/About'
import { useStore } from '../context/StoreContext'

export default function HomePage() {
  const { user } = useStore()
  return (
    <>
      <Hero />
      <Features />
      <HowItWorks />
      <section className="section bg-white">
        <div className="container-x">
          <div className="mb-10 max-w-2xl">
            <span className="eyebrow">Community Reports</span>
            <h2 className="section-title">Latest verified reports</h2>
            <p className="section-lead">Flooded roads reported by residents and approved by CDRRMO Lipa City.</p>
          </div>
          <CommunityReports limit={3} showFilters={false} />
        </div>
      </section>
      <section className="bg-navy-900 py-14 text-white">
        <div className="container-x flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
          <div>
            <h2 className="text-2xl font-bold text-white sm:text-3xl">Seen flooding in your area?</h2>
            <p className="mt-2 text-slate-300">A quick report with a photo helps CDRRMO and your neighbors respond faster.</p>
          </div>
          {user ? (
            <Link to="/submit" className="btn-primary"><Send className="h-4 w-4" /> Submit a Report</Link>
          ) : (
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="btn-primary">Create an account</Link>
              <Link to="/login?next=%2Fsubmit" className="btn-ghost"><LogIn className="h-4 w-4" /> Log in to report</Link>
            </div>
          )}
        </div>
      </section>
      <About />
    </>
  )
}
