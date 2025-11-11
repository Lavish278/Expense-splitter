"use client"

import { useState, useEffect } from "react"
import { GroupCard } from "./group-card"
import { StatsCard } from "./stats-card"
import { AddGroupModal } from "./add-group-modal"
import { supabase } from "@/lib/supabase/client"

interface Group {
  id: string
  name: string
  members: number
  totalExpense: number
  color: string
  memberNames: string[]
}

interface Expense {
  id: string
  description: string
  amount: number
  paidBy: string
  splitAmong: string[]
  date: string
  category: string
}

interface DashboardProps {
  onSelectGroup: (groupId: string) => void
  userId: string
  userName: string
}

export function Dashboard({ onSelectGroup, userId, userName }: DashboardProps) {
  const [groups, setGroups] = useState<Group[]>([])
  const [isAddGroupOpen, setIsAddGroupOpen] = useState(false)
  const [totals, setTotals] = useState({ totalOwed: 0, totalOwe: 0, totalExpense: 0 })

  useEffect(() => {
    if (!userId) return
    const load = async () => {
      // Load groups owned by the user
      const { data: dbGroups } = await supabase
        .from("groups")
        .select("id, name")
        .eq("owner_id", userId)
        .order("created_at", { ascending: true })

      const results: Group[] = []
      if (dbGroups) {
        for (const g of dbGroups) {
          const { data: membersRows } = await supabase
            .from("group_members")
            .select("display_name")
            .eq("group_id", g.id)
            .order("created_at", { ascending: true })
          const memberNames = (membersRows || []).map((m) => m.display_name)
          results.push({
            id: g.id,
            name: g.name,
            members: memberNames.length,
            totalExpense: 0,
            color: [
              "from-emerald-500 to-emerald-600",
              "from-pink-500 to-pink-600",
              "from-indigo-500 to-indigo-600",
            ][results.length % 3],
            memberNames,
          })
        }
      }
      setGroups(results)

      // Compute totals across groups by fetching expenses per group
      let grandExpense = 0
      let totalOwed = 0
      let totalOwe = 0
      const allResults: Group[] = []
      for (const gr of results) {
        const { data: exps } = await supabase
          .from("expenses")
          .select("id, amount, paid_by_name, date, category")
          .eq("group_id", gr.id)
        const expenses = (exps || []).map((e) => ({
          id: e.id,
          description: "",
          amount: Number(e.amount) || 0,
          paidBy: e.paid_by_name,
          splitAmong: [],
          date: e.date,
          category: e.category || "",
        }))
        const totalExpense = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
        grandExpense += totalExpense

        // Settlements should include only explicitly listed members
        const allMembers = gr.memberNames
        // If current user is not a listed member, skip accumulating personal totals
        if (allMembers.includes(userName)) {
          const paid: Record<string, number> = {}
          allMembers.forEach((m) => (paid[m] = 0))
          expenses.forEach((e) => {
            if (paid.hasOwnProperty(e.paidBy)) paid[e.paidBy] += Number(e.amount) || 0
          })
          const perPerson = allMembers.length > 0 ? totalExpense / allMembers.length : 0
          const userPaid = paid[userName] || 0
          const userBalance = userPaid - perPerson
          if (userBalance > 0.01) totalOwed += userBalance
          else if (userBalance < -0.01) totalOwe += Math.abs(userBalance)
        }

        allResults.push({ ...gr, totalExpense })
      }
      setGroups(allResults)
      setTotals({ totalExpense: grandExpense, totalOwed, totalOwe })
    }
    void load()
  }, [userId, userName])

  // settlements are computed in load() and stored in totals

  const totalExpense = totals.totalExpense
  const totalOwed = totals.totalOwed
  const totalOwe = totals.totalOwe

  const handleDeleteGroup = async (groupId: string) => {
    if (!userId) return
    await supabase.from("groups").delete().eq("id", groupId)
    setGroups((prev) => prev.filter((g) => g.id !== groupId))
  }

  const handleAddGroup = async (groupName: string, memberNames: string[]) => {
    if (!userId) return
    const { data: inserted, error } = await supabase
      .from("groups")
      .insert({ name: groupName, owner_id: userId })
      .select("id, name")
      .single()
    if (error || !inserted) return

    // Insert members
    if (memberNames.length > 0) {
      const rows = memberNames.map((n) => ({
        group_id: inserted.id,
        display_name: n,
        added_by: userId,
      }))
      await supabase.from("group_members").insert(rows)
    }

    const newGroup: Group = {
      id: inserted.id,
      name: inserted.name,
      members: memberNames.length,
      totalExpense: 0,
      color: ["from-emerald-500 to-emerald-600", "from-pink-500 to-pink-600", "from-indigo-500 to-indigo-600"][
        groups.length % 3
      ],
      memberNames: memberNames,
    }
    setGroups((prev) => [...prev, newGroup])
    setIsAddGroupOpen(false)
  }

  return (
    <div className="space-y-8">
      <div className="relative overflow-hidden rounded-2xl border border-border bg-gradient-to-br from-blue-500/10 via-cyan-500/10 to-emerald-500/10 p-6 md:p-10">
        <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-blue-500/20 blur-3xl" />
        <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-extrabold tracking-tight bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
              Track and Split Easily
            </h2>
            <p className="mt-2 text-muted-foreground max-w-xl">
              Create groups, add expenses, and see clear settlements among members. Make sharing costs effortless.
            </p>
          </div>
          <button
            onClick={() => setIsAddGroupOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 px-5 py-3 text-white font-semibold shadow-sm hover:from-blue-700 hover:to-cyan-700 transition-all duration-200"
          >
            ➕ Create Group
          </button>
        </div>
      </div>
      <div className="flex flex-wrap items-stretch justify-center gap-6">
        <StatsCard label="Total Groups" value={groups.length} icon="📊" />
        <StatsCard label="Total Expenses" value={`₹${totalExpense}`} icon="💰" />
      </div>

      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-3xl font-bold text-foreground">Your Groups</h2>
          <button
            onClick={() => setIsAddGroupOpen(true)}
            className="flex items-center gap-2 px-4 py-2.5 bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
          >
            ➕ New Group
          </button>
        </div>

        {groups.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {groups.map((group) => (
              <GroupCard
                key={group.id}
                group={group}
                onSelect={() => onSelectGroup(group.id)}
                onDelete={() => handleDeleteGroup(group.id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-border p-10 text-center bg-gradient-to-b from-background to-blue-500/5">
            <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-cyan-500 text-white text-2xl shadow">
              ₹
            </div>
            <h3 className="text-2xl font-bold">No groups yet</h3>
            <p className="mt-2 text-muted-foreground max-w-md mx-auto">
              Start by creating your first group and add members you want to split expenses with.
            </p>
            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                onClick={() => setIsAddGroupOpen(true)}
                className="px-5 py-2.5 rounded-lg bg-gradient-to-r from-blue-600 to-cyan-600 text-white font-semibold hover:from-blue-700 hover:to-cyan-700 transition-all"
              >
                Create your first group
              </button>
              <span className="text-muted-foreground">or</span>
              <span className="px-4 py-2.5 rounded-lg border border-border">Explore the UI</span>
            </div>
          </div>
        )}
      </div>

      <AddGroupModal isOpen={isAddGroupOpen} onClose={() => setIsAddGroupOpen(false)} onAdd={handleAddGroup} />
    </div>
  )
}
