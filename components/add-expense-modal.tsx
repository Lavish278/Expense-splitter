"use client"

import type React from "react"

import { useState } from "react"

interface Expense {
  description: string
  amount: number
  paidBy: string
  date: string
  category: string
}

interface AddExpenseModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (expense: Expense) => void
  members: string[]
  userName: string
}

export function AddExpenseModal({ isOpen, onClose, onAdd, members, userName }: AddExpenseModalProps) {
  const allPayers = members

  const [formData, setFormData] = useState({
    description: "",
    amount: "",
    paidBy: allPayers.length > 0 ? allPayers[0] : "Select member",
    date: new Date().toISOString().split("T")[0],
    category: "Food",
  })

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onAdd({
      ...formData,
      amount: Number.parseFloat(formData.amount),
    })
    setFormData({
      description: "",
      amount: "",
      paidBy: allPayers.length > 0 ? allPayers[0] : "Select member",
      date: new Date().toISOString().split("T")[0],
      category: "Food",
    })
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-foreground">Add Expense</h3>
          <button onClick={onClose} className="p-1 hover:bg-accent rounded-lg transition-colors text-xl">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Description</label>
            <input
              type="text"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="e.g., Dinner, Gas, Hotel"
              className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Amount</label>
            <input
              type="number"
              step="0.01"
              value={formData.amount}
              onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
              placeholder="0.00"
              className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Paid By</label>
            <select
              value={formData.paidBy}
              onChange={(e) => setFormData({ ...formData, paidBy: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            >
              {allPayers.map((payer) => (
                <option key={payer} value={payer}>
                  {payer}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Category</label>
            <select
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            >
              <option>Food</option>
              <option>Transport</option>
              <option>Accommodation</option>
              <option>Entertainment</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-foreground mb-2">Date</label>
            <input
              type="date"
              value={formData.date}
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
              className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 hover:bg-white/20 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg font-semibold transition-all transform hover:scale-105"
            >
              Add
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
