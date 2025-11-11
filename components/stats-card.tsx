interface StatsCardProps {
  label: string
  value: string | number
  icon: string
}

export function StatsCard({ label, value, icon }: StatsCardProps) {
  return (
    <div className="rounded-2xl border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md p-6 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-muted-foreground text-sm font-medium mb-2">{label}</p>
          <p className="text-3xl font-extrabold text-foreground tracking-tight">{value}</p>
        </div>
        <span className="text-3xl drop-shadow-sm">{icon}</span>
      </div>
      <div className="mt-4 h-1 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-full w-full" />
    </div>
  )
}
