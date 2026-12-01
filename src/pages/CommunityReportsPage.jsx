import CommunityReports from '../components/CommunityReports'

export default function CommunityReportsPage() {
  return (
    <section className="bg-white py-12 sm:py-16">
      <div className="container-x">
        <div className="mb-8 max-w-2xl">
          <span className="eyebrow">Community Reports</span>
          <h1 className="section-title">Flooded roads, reported by residents</h1>
          <p className="section-lead">Only reports approved by CDRRMO Lipa City are shown here.</p>
        </div>
        <CommunityReports />
      </div>
    </section>
  )
}
