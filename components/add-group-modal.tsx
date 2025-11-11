"use client"

import type React from "react"
import { useState } from "react"

interface AddGroupModalProps {
  isOpen: boolean
  onClose: () => void
  onAdd: (groupName: string, memberNames: string[]) => void
}

export function AddGroupModal({ isOpen, onClose, onAdd }: AddGroupModalProps) {
  const [step, setStep] = useState<"initial" | "members">("initial")
  const [groupName, setGroupName] = useState("")
  const [memberCount, setMemberCount] = useState(2)
  const [memberNames, setMemberNames] = useState<string[]>([])

  const handleInitialSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (groupName.trim()) {
      setMemberNames(Array(memberCount).fill(""))
      setStep("members")
    }
  }

  const handleMemberChange = (index: number, value: string) => {
    const updated = [...memberNames]
    updated[index] = value
    setMemberNames(updated)
  }

  const handleMembersSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    const validNames = memberNames.filter((name) => name.trim().length > 0)
    if (validNames.length === memberCount) {
      onAdd(
        groupName,
        memberNames.map((name) => name.trim()),
      )
      setGroupName("")
      setMemberCount(2)
      setMemberNames([])
      setStep("initial")
    }
  }

  const handleClose = () => {
    setGroupName("")
    setMemberCount(2)
    setMemberNames([])
    setStep("initial")
    onClose()
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-md z-50 flex items-center justify-center p-4">
      <div className="rounded-2xl border border-white/20 dark:border-white/10 bg-white/70 dark:bg-white/5 backdrop-blur-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-foreground">
            {step === "initial" ? "Create New Group" : "Add Members"}
          </h3>
          <button onClick={handleClose} className="p-1 hover:bg-white/20 rounded-lg transition-colors text-xl">
            ✕
          </button>
        </div>

        {step === "initial" ? (
          <form onSubmit={handleInitialSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Group Name</label>
              <input
                type="text"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
                placeholder="e.g., Weekend Trip, Apartment, Dinner"
                className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                autoFocus
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Number of Members: {memberCount}</label>
              <input
                type="range"
                min="2"
                max="10"
                value={memberCount}
                onChange={(e) => setMemberCount(Number(e.target.value))}
                className="w-full h-2 bg-white/20 dark:bg-white/10 rounded-lg appearance-none cursor-pointer"
              />
              <p className="text-xs text-muted-foreground mt-2">Select how many people will be in this group</p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                className="flex-1 px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 hover:bg-white/20 transition-colors font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg font-semibold transition-all transform hover:scale-105"
              >
                Next
              </button>
            </div>
          </form>
        ) : (
          <form onSubmit={handleMembersSubmit} className="space-y-4">
            <div className="space-y-3">
              {memberNames.map((name, index) => (
                <div key={index}>
                  <label className="block text-sm font-medium text-foreground mb-1">Member {index + 1}</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => handleMemberChange(index, e.target.value)}
                    placeholder={`Enter name of member ${index + 1}`}
                    className="w-full px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 bg-white/60 dark:bg-white/5 backdrop-blur-md text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all"
                    autoFocus={index === 0}
                    required
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={() => setStep("initial")}
                className="flex-1 px-4 py-2.5 rounded-lg border border-white/20 dark:border-white/10 hover:bg-white/20 transition-colors font-medium"
              >
                Back
              </button>
              <button
                type="submit"
                className="flex-1 px-4 py-2.5 bg-gradient-to-r from-blue-600 to-cyan-600 hover:from-blue-700 hover:to-cyan-700 text-white rounded-lg font-semibold transition-all transform hover:scale-105"
              >
                Create Group
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  )
}
