type StatCardProps = {
  icon: string
  label: string
  value: string | number
  accent?: 'brand' | 'accent' | 'emerald' | 'amber' | 'rose'
}

const accentClasses: Record<NonNullable<StatCardProps['accent']>, string> = {
  brand:   'bg-brand/20 text-ink',
  accent:  'bg-accent-light text-accent',
  emerald: 'bg-emerald-100 text-emerald-700',
  amber:   'bg-amber-100 text-amber-700',
  rose:    'bg-rose-100 text-rose-700',
}

function StatCard({ icon, label, value, accent = 'brand' }: StatCardProps) {
  return (
    <div className="bg-white rounded-2xl shadow-sm ring-1 ring-black/5 p-5 flex items-center gap-4">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center text-2xl flex-shrink-0 ${accentClasses[accent]}`}>
        {icon}
      </div>
      <div className="min-w-0">
        <p className="text-2xl font-black text-ink leading-tight">{value}</p>
        <p className="text-xs font-semibold text-ink-muted truncate">{label}</p>
      </div>
    </div>
  )
}

export default StatCard
