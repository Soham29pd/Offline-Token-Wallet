'use client'

import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from '@/lib/auth-context'
import { AuthForm } from '@/components/auth-form'
import { WalletDashboard } from '@/components/wallet-dashboard'
import { SetupWizard } from '@/components/setup-wizard'
import { Toaster } from '@/components/ui/toaster'
import { isConfigured } from '@/lib/config-store'

function AppContent() {
  const { user, loading } = useAuth()
  const [configured, setConfigured] = useState(false)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    // Check if app is configured
    setConfigured(isConfigured())
    setChecking(false)
  }, [])

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  // Show setup wizard if not configured
  if (!configured) {
    return <SetupWizard onComplete={() => setConfigured(true)} />
  }

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <div className="text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    )
  }

  return user ? <WalletDashboard /> : <AuthForm />
}

export default function Page() {
  return (
    <AuthProvider>
      <AppContent />
      <Toaster />
    </AuthProvider>
  )
}
