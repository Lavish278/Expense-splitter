"use client"

import { useState, useEffect } from "react"
import { ThemeToggle } from "@/components/theme-toggle"
import { Dashboard } from "@/components/dashboard"
import { GroupDetail } from "@/components/group-detail"
import { LoginForm } from "@/components/login-form"
import { SignupForm } from "@/components/signup-form"
import { supabase } from "@/lib/supabase/client"

type View = "login" | "signup" | "dashboard" | "group-detail"

export default function Home() {
  const [view, setView] = useState<View>("login")
  const [selectedGroupId, setSelectedGroupId] = useState<string>("")
  const [userName, setUserName] = useState<string>("")
  const [userId, setUserId] = useState<string>("")
  const [members, setMembers] = useState<string[]>([])
  const [mounted, setMounted] = useState(false)

  useEffect(() => {
    const init = async () => {
      setMounted(true)
      const { data } = await supabase.auth.getSession()
      const session = data.session
      if (session?.user?.id) {
        setUserId(session.user.id)
        const { data: profile } = await supabase
          .from("profiles")
          .select("name")
          .eq("id", session.user.id)
          .single()
        if (profile?.name) setUserName(profile.name)
        setView("dashboard")
      } else {
        setView("login")
      }
    }
    void init()
  }, [])

  if (!mounted) return null

  const handleLoginSuccess = (name: string) => {
    setUserName(name)
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id
      if (uid) setUserId(uid)
    })
    setView("dashboard")
  }

  const handleSignupSuccess = (name: string) => {
    setUserName(name)
    supabase.auth.getSession().then(({ data }) => {
      const uid = data.session?.user?.id
      if (uid) setUserId(uid)
    })
    setView("dashboard")
  }

  const handleLogout = async () => {
    await supabase.auth.signOut()
    setUserId("")
    setUserName("")
    setMembers([])
    setView("login")
  }

  const handleSelectGroup = async (groupId: string) => {
    setSelectedGroupId(groupId)
    // fetch members from DB
    const { data: gm } = await supabase
      .from("group_members")
      .select("display_name")
      .eq("group_id", groupId)
      .order("created_at", { ascending: true })
    setMembers((gm || []).map((m) => m.display_name))
    setView("group-detail")
  }

  const handleBack = () => {
    setView("dashboard")
  }

  if (!userId) {
    if (view === "signup") {
      return <SignupForm onSignupSuccess={handleSignupSuccess} onSwitchToLogin={() => setView("login")} />
    }
    return <LoginForm onLoginSuccess={handleLoginSuccess} onSwitchToSignup={() => setView("signup")} />
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-background transition-colors duration-300">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border/50 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-cyan-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">₹</span>
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-cyan-600 dark:from-blue-400 dark:to-cyan-400 bg-clip-text text-transparent">
              Expense Splitter
            </h1>
          </div>
          <div className="flex items-center gap-6">
            <button
              onClick={handleLogout}
              className="px-4 py-2 rounded-lg bg-red-500/10 hover:bg-red-500/20 text-red-600 dark:text-red-400 font-medium transition-colors text-sm"
            >
              Logout
            </button>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        {view === "dashboard" && (
          <Dashboard onSelectGroup={handleSelectGroup} userId={userId} userName={userName} />
        )}
        {view === "group-detail" && (
          <GroupDetail groupId={selectedGroupId} onBack={handleBack} members={members} userName={userName} userId={userId} />
        )}
      </main>
    </div>
  )
}
