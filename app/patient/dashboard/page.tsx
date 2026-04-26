'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HealthMetrics } from '@/components/health-metrics'
import { AlertCircle, LogOut, Wifi } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'

interface Metric {
  id: string
  metric_type: string
  value: number
  unit: string
  recorded_at: string
  source: string
}

interface User {
  id: string
  email: string
  full_name: string
  role: string
}

export default function PatientDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [metrics, setMetrics] = useState<Metric[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isSyncing, setIsSyncing] = useState(false)
  const [fitbitConnected, setFitbitConnected] = useState(false)

  useEffect(() => {
    // Get user info from token/session
    const getUserInfo = async () => {
      try {
        const response = await fetch('/api/user/profile')
        if (!response.ok) {
          router.push('/auth/login')
          return
        }
        const data = await response.json()
        setUser(data.user)
        await fetchMetrics()
        await checkFitbitConnection()
      } catch (err) {
        console.error('Error fetching user:', err)
        router.push('/auth/login')
      } finally {
        setIsLoading(false)
      }
    }

    getUserInfo()
  }, [router])

  const fetchMetrics = async () => {
    try {
      const response = await fetch('/api/patient/metrics')
      if (response.ok) {
        const data = await response.json()
        setMetrics(data.metrics || [])
      }
    } catch (err) {
      console.error('Error fetching metrics:', err)
    }
  }

  const checkFitbitConnection = async () => {
    try {
      const response = await fetch('/api/fitbit/status')
      if (response.ok) {
        const data = await response.json()
        setFitbitConnected(data.connected)
      }
    } catch (err) {
      console.error('Error checking Fitbit connection:', err)
    }
  }

  const handleFitbitConnect = () => {
    // Generate PKCE code challenge
    const codeVerifier = Math.random().toString(36).substring(2, 15) + Math.random().toString(36).substring(2, 15)
    sessionStorage.setItem('fitbit_code_verifier', codeVerifier)
    
    const state = Math.random().toString(36).substring(2, 15)
    sessionStorage.setItem('fitbit_state', state)

    // In production, hash the code_verifier to create code_challenge
    // For now, using the verifier directly (not recommended for production)
    const codeChallenge = codeVerifier

    const fitbitAuthUrl = `/api/fitbit/auth?state=${state}&code_challenge=${codeChallenge}`
    window.location.href = fitbitAuthUrl
  }

  const handleSyncMetrics = async () => {
    setIsSyncing(true)
    try {
      const response = await fetch('/api/patient/sync-metrics', {
        method: 'POST',
      })

      if (response.ok) {
        await fetchMetrics()
      } else {
        setError('Failed to sync metrics')
      }
    } catch (err) {
      setError('Error syncing metrics')
    } finally {
      setIsSyncing(false)
    }
  }

  const handleLogout = async () => {
    try {
      await fetch('/api/auth/logout', { method: 'POST' })
      router.push('/auth/login')
    } catch (err) {
      console.error('Logout error:', err)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
          <p className="mt-4 text-muted-foreground">Loading dashboard...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Health Dashboard</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Welcome back, {user?.full_name}
              </p>
            </div>
            <Button
              variant="outline"
              size="icon"
              onClick={handleLogout}
              title="Logout"
            >
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Alert */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Fitbit Connection Card */}
        <Card className="mb-8 bg-card border-primary/20">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Wifi className="h-5 w-5 text-primary" />
                <div>
                  <CardTitle>Fitbit Device Connection</CardTitle>
                  <CardDescription>
                    {fitbitConnected
                      ? 'Your Fitbit device is connected. Health data will sync automatically.'
                      : 'Connect your Fitbit device to start tracking your health metrics.'}
                  </CardDescription>
                </div>
              </div>
              <div className="flex gap-2">
                {fitbitConnected ? (
                  <>
                    <Button
                      onClick={handleSyncMetrics}
                      disabled={isSyncing}
                      variant="outline"
                    >
                      {isSyncing ? 'Syncing...' : 'Sync Now'}
                    </Button>
                    <div className="w-3 h-3 rounded-full bg-green-500 my-auto" title="Connected" />
                  </>
                ) : (
                  <Button onClick={handleFitbitConnect} className="bg-primary">
                    Connect Fitbit
                  </Button>
                )}
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Health Metrics */}
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-semibold text-foreground mb-4">Your Health Metrics</h2>
            <HealthMetrics metrics={metrics} isLoading={isLoading} />
          </div>
        </div>
      </main>
    </div>
  )
}
