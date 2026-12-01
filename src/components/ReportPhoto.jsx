import FloodScene from './FloodScene'

// Shows the uploaded photo, or a drawn placeholder scene for demo reports without one.
export default function ReportPhoto({ report, className = '' }) {
  if (report.photo) return <img src={report.photo} alt={`Flooding at ${report.location}`} className={`object-cover ${className}`} loading="lazy" />
  return <FloodScene variant={report.scene ?? 0} className={className} />
}
