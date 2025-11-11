"use client"

import { useState, useEffect } from "react"
import { ExpenseItem } from "./expense-item"
import { AddExpenseModal } from "./add-expense-modal"
import { Settlements } from "./settlements"
import { supabase } from "@/lib/supabase/client"

interface Expense {
  id: string
  description: string
  amount: number
  paidBy: string
  date: string
  category: string
}

interface GroupDetailProps {
  groupId: string
  onBack: () => void
  members: string[]
  userName: string
  userId: string
}

export function GroupDetail({ groupId, onBack, members, userName, userId }: GroupDetailProps) {
  const [expenses, setExpenses] = useState<Expense[]>([])

  const [isAddExpenseOpen, setIsAddExpenseOpen] = useState(false)

  useEffect(() => {
    const load = async () => {
      if (!groupId) return
      const { data } = await supabase
        .from("expenses")
        .select("id, description, amount, paid_by_name, date, category")
        .eq("group_id", groupId)
        .order("created_at", { ascending: true })
      const mapped: Expense[] = (data || []).map((e: any) => ({
        id: e.id,
        description: e.description,
        amount: Number(e.amount) || 0,
        paidBy: e.paid_by_name,
        date: e.date,
        category: e.category || "",
      }))
      setExpenses(mapped)
    }
    void load()
  }, [groupId])

  useEffect(() => {
    // no local persistence when using Supabase
  }, [expenses, groupId])

  const totalExpenses = expenses.reduce((sum, e) => sum + e.amount, 0)

  const handleAddExpense = async (expense: Omit<Expense, "id">) => {
    if (!userId) return
    const { data, error } = await supabase
      .from("expenses")
      .insert({
        group_id: groupId,
        description: expense.description,
        amount: expense.amount,
        paid_by_name: expense.paidBy,
        category: expense.category,
        date: expense.date,
        created_by: userId,
      })
      .select("id")
      .single()
    if (!error && data) {
      setExpenses([...expenses, { ...expense, id: data.id }])
    }
    setIsAddExpenseOpen(false)
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-lg border border-border hover:bg-accent transition-colors text-foreground"
        >
          ← Back
        </button>
        <h2 className="text-3xl font-bold text-foreground">Weekend Trip</h2>
        <div />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-red-500/10 flex items-center justify-center text-lg">📉</div>
            <p className="text-muted-foreground text-sm">Total Expenses</p>
          </div>
          <p className="text-3xl font-bold text-foreground">₹{totalExpenses}</p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-green-500/10 flex items-center justify-center text-lg">📈</div>
            <p className="text-muted-foreground text-sm">Per Person</p>
          </div>
          <p className="text-3xl font-bold text-foreground">
            ₹{members.length > 0 ? Math.round(totalExpenses / members.length) : 0}
          </p>
        </div>

        <div className="bg-card border border-border rounded-xl p-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="w-10 h-10 rounded-lg bg-blue-500/10 flex items-center justify-center text-lg">👥</div>
            <p className="text-muted-foreground text-sm">Members</p>
          </div>
          <p className="text-3xl font-bold text-foreground">{members.length}</p>
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-foreground">Expenses</h3>
          <button
            onClick={() => setIsAddExpenseOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
          >
            ➕ Add Expense
          </button>
        </div>

        <div className="space-y-3">
          {expenses.length > 0 ? (
            expenses.map((expense) => <ExpenseItem key={expense.id} expense={expense} />)
          ) : (
            <div className="text-center py-8 bg-card rounded-xl border border-border">
              <p className="text-muted-foreground">No expenses added yet. Click "Add Expense" to get started!</p>
            </div>
          )}
        </div>
      </div>

      <Settlements expenses={expenses} members={members} userName={userName} />

      <AddExpenseModal
        isOpen={isAddExpenseOpen}
        onClose={() => setIsAddExpenseOpen(false)}
        onAdd={handleAddExpense}
        members={members}
        userName={userName}
      />
    </div>
  )
}
