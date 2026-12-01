import Navbar from './components/Navbar'
import Hero from './components/Hero'
import FloodMap from './components/FloodMap'
import Features from './components/Features'
import HowItWorks from './components/HowItWorks'
import Reports from './components/Reports'
import SubmitReport from './components/SubmitReport'
import About from './components/About'
import Footer from './components/Footer'
import FloatingReportButton from './components/FloatingReportButton'

export default function App() {
  return (
    <>
      <a href="#map" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-white focus:px-4 focus:py-2">
        Skip to flood map
      </a>
      <Navbar />
      <main>
        <Hero />
        <FloodMap />
        <Features />
        <HowItWorks />
        <Reports />
        <SubmitReport />
        <About />
      </main>
      <Footer />
      <FloatingReportButton />
    </>
  )
}
