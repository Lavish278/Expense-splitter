"use client"

import { useState } from "react"

interface Expense {
  id: string
  description: string
  amount: number
  paidBy: string
  date: string
  category: string
}

interface SettlementsProps {
  expenses: Expense[]
  members: string[]
  userName: string
}

export function Settlements({ expenses, members, userName }: SettlementsProps) {
  const [selectedMember, setSelectedMember] = useState<string | null>(null)

  const calculateSettlements = () => {
    const allMembers = members

    const paid: Record<string, number> = {}
    allMembers.forEach((member) => {
      paid[member] = 0
    })

    expenses.forEach((expense) => {
      if (paid.hasOwnProperty(expense.paidBy)) {
        paid[expense.paidBy] += Number(expense.amount) || 0
      }
    })

    const totalExpense = expenses.reduce((sum, e) => sum + (Number(e.amount) || 0), 0)
    const perPerson = allMembers.length > 0 ? totalExpense / allMembers.length : 0

    // Calculate each person's balance (positive = owed money, negative = owes money)
    const balances: Record<string, number> = {}
    allMembers.forEach((member) => {
      balances[member] = paid[member] - perPerson
    })

    const netDebts: Record<string, Record<string, number>> = {}

    // Initialize net debts matrix
    allMembers.forEach((member) => {
      netDebts[member] = {}
      allMembers.forEach((other) => {
        if (member !== other) {
          netDebts[member][other] = 0
        }
      })
    })

    // Calculate detailed payment obligations
    const debts: { from: string; to: string; amount: number }[] = []

    // Separate people into debtors and creditors
    const debtors = Object.entries(balances)
      .filter(([_, balance]) => balance < -0.01)
      .map(([person, balance]) => ({ person, amount: Math.abs(balance) }))

    const creditors = Object.entries(balances)
      .filter(([_, balance]) => balance > 0.01)
      .map(([person, balance]) => ({ person, amount: balance }))

    // Match debtors with creditors
    let debtorIdx = 0
    let creditorIdx = 0

    while (debtorIdx < debtors.length && creditorIdx < creditors.length) {
      const debtor = debtors[debtorIdx]
      const creditor = creditors[creditorIdx]
      const settlementAmount = Math.min(debtor.amount, creditor.amount)

      if (settlementAmount > 0.01) {
        debts.push({
          from: debtor.person,
          to: creditor.person,
          amount: settlementAmount,
        })
        netDebts[debtor.person][creditor.person] += settlementAmount
      }

      debtor.amount -= settlementAmount
      creditor.amount -= settlementAmount

      if (debtor.amount <= 0.01) debtorIdx++
      if (creditor.amount <= 0.01) creditorIdx++
    }

    const finalDebts: { from: string; to: string; amount: number }[] = []

    for (const person of allMembers) {
      for (const other of allMembers) {
        if (person < other) {
          // Process each pair only once
          const aOwesB = netDebts[person][other] || 0
          const bOwesA = netDebts[other][person] || 0

          if (aOwesB > bOwesA) {
            // Person owes other net amount
            const netAmount = aOwesB - bOwesA
            if (netAmount > 0.01) {
              finalDebts.push({
                from: person,
                to: other,
                amount: netAmount,
              })
            }
          } else if (bOwesA > aOwesB) {
            // Other owes person net amount
            const netAmount = bOwesA - aOwesB
            if (netAmount > 0.01) {
              finalDebts.push({
                from: other,
                to: person,
                amount: netAmount,
              })
            }
          }
        }
      }
    }

    return { balances, debts: finalDebts }
  }

  const { balances, debts } = calculateSettlements()

  const getSelectedMemberDetails = () => {
    if (!selectedMember) return null

    const owes = debts.filter((d) => d.from === selectedMember)
    const receives = debts.filter((d) => d.to === selectedMember)

    return { owes, receives }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold text-foreground">Settlements</h3>
      </div>

      {/* User-specific summary removed per requirements */}

      {/* User-specific pay/receive sections removed */}

      {Object.entries(balances).length > 0 && (
        <div className="mt-6">
          <h4 className="text-lg font-semibold text-foreground mb-3">Summary:</h4>
          <div className="space-y-2">
            {Object.entries(balances)
              .map(([member, balance]) => {
                const isSelected = member === selectedMember

                return (
                  <div key={member}>
                    <button
                      onClick={() => setSelectedMember(isSelected ? null : member)}
                      className={`w-full flex items-center justify-between p-4 rounded-lg border transition-all cursor-pointer hover:shadow-md ${
                        balance > 0.01
                          ? "bg-green-500/10 border-green-500/30 hover:bg-green-500/20"
                          : balance < -0.01
                            ? "bg-red-500/10 border-red-500/30 hover:bg-red-500/20"
                            : "bg-gray-500/10 border-gray-500/30 hover:bg-gray-500/20"
                      }`}
                    >
                      <span className={`text-foreground font-semibold`}>
                        {member}
                      </span>
                      {balance > 0.01 ? (
                        <span className="text-green-600 dark:text-green-400 font-semibold">
                          Owed ₹{balance.toFixed(2)}
                        </span>
                      ) : balance < -0.01 ? (
                        <span className="text-red-600 dark:text-red-400 font-semibold">
                          Owes ₹{Math.abs(balance).toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-gray-500">Settled</span>
                      )}
                    </button>

                    {isSelected && getSelectedMemberDetails() && (
                      <div className="mt-2 p-4 bg-background/50 border border-foreground/10 rounded-lg space-y-3 ml-2">
                        {getSelectedMemberDetails()!.owes.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold text-foreground mb-2">{member} owes to:</p>
                            <div className="space-y-2">
                              {getSelectedMemberDetails()!.owes.map((debt, idx) => (
                                <div
                                  key={idx}
                                  className="text-sm text-foreground/80 flex justify-between p-2 bg-red-500/5 rounded"
                                >
                                  <span>{debt.to}</span>
                                  <span className="text-red-600 dark:text-red-400 font-semibold">
                                    ₹{debt.amount.toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {getSelectedMemberDetails()!.receives.length > 0 && (
                          <div>
                            <p className="text-sm font-semibold text-foreground mb-2">{member} receives from:</p>
                            <div className="space-y-2">
                              {getSelectedMemberDetails()!.receives.map((debt, idx) => (
                                <div
                                  key={idx}
                                  className="text-sm text-foreground/80 flex justify-between p-2 bg-green-500/5 rounded"
                                >
                                  <span>{debt.from}</span>
                                  <span className="text-green-600 dark:text-green-400 font-semibold">
                                    ₹{debt.amount.toFixed(2)}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {getSelectedMemberDetails()!.owes.length === 0 &&
                          getSelectedMemberDetails()!.receives.length === 0 && (
                            <p className="text-sm text-foreground/60 text-center py-2">{member} is all settled!</p>
                          )}
                      </div>
                    )}
                  </div>
                )
              })}
          </div>
        </div>
      )}
    </div>
  )
}
