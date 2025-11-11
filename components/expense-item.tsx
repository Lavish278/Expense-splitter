"use client"

interface Expense {
  id: string
  description: string
  amount: number
  paidBy: string
  date: string
  category: string
}

interface ExpenseItemProps {
  expense: Expense
}

export function ExpenseItem({ expense }: ExpenseItemProps) {
  const categoryColors: Record<string, string> = {
    Food: "bg-orange-500/10 text-orange-700 dark:text-orange-400",
    Transport: "bg-blue-500/10 text-blue-700 dark:text-blue-400",
    Accommodation: "bg-purple-500/10 text-purple-700 dark:text-purple-400",
    Entertainment: "bg-pink-500/10 text-pink-700 dark:text-pink-400",
  }

  return (
    <div className="rounded-2xl border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md p-4 hover:shadow-lg transition-all duration-300 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <h4 className="text-lg font-semibold text-foreground">{expense.description}</h4>
            <span
              className={`text-xs font-medium px-2.5 py-1 rounded-full ${categoryColors[expense.category] || "bg-gray-500/10 text-gray-700"}`}
            >
              {expense.category}
            </span>
          </div>

          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <div className="flex items-center gap-1">👤 {expense.paidBy}</div>
            <div className="flex items-center gap-1">📅 {new Date(expense.date).toLocaleDateString()}</div>
          </div>
        </div>

        <div className="text-right">
          <p className="text-2xl font-extrabold text-transparent bg-gradient-to-r from-green-600 to-emerald-600 dark:from-green-400 dark:to-emerald-400 bg-clip-text">
            ₹{expense.amount}
          </p>
        </div>
      </div>
    </div>
  )
}
