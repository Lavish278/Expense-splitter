"use client"

interface Group {
  id: string
  name: string
  members: number
  totalExpense: number
  color: string
}

interface GroupCardProps {
  group: Group
  onSelect: () => void
  onDelete?: () => void
}

export function GroupCard({ group, onSelect, onDelete }: GroupCardProps) {
  return (
    <button
      onClick={onSelect}
      className="text-left w-full p-6 rounded-2xl border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5"
    >
      <div className="flex items-start justify-between mb-4">
        <div
          className={`w-12 h-12 rounded-lg bg-gradient-to-br ${group.color} flex items-center justify-center text-xl`}
        >
          💸
        </div>
        <div className="flex items-center gap-2">
          {onDelete && (
            <span
              role="button"
              onClick={(e) => {
                e.stopPropagation()
                onDelete()
              }}
              title="Delete group"
              className="text-red-500 hover:text-red-600 text-sm border border-red-500/40 px-2 py-0.5 rounded-md"
            >
              Delete
            </span>
          )}
          <span className="text-muted-foreground">→</span>
        </div>
      </div>

      <h3 className="text-xl font-extrabold text-foreground tracking-tight mb-2">{group.name}</h3>

      <div className="space-y-3">
        <div className="flex items-center gap-2 text-muted-foreground text-sm">👥 {group.members} members</div>
        <div className="pt-3 border-t border-border">
          <p className="text-sm text-muted-foreground mb-1">Total Spent</p>
          <p className="text-2xl font-extrabold text-transparent bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text">
            ₹{group.totalExpense}
          </p>
        </div>
      </div>
    </button>
  )
}
