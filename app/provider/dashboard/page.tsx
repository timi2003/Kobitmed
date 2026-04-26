'use client'

import { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { HealthMetrics } from '@/components/health-metrics'
import { LogOut, Plus, AlertCircle } from 'lucide-react'
import { Alert, AlertDescription } from '@/components/ui/alert'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'

interface Patient {
  id: string
  user_id: string
  user: {
    full_name: string
    email: string
  }
  doctor_patient_relationships?: any[]
}

interface Metric {
  id: string
  metric_type: string
  value: number
  unit: string
  recorded_at: string
  source: string
  user_id: string
}

interface User {
  id: string
  email: string
  full_name: string
  role: string
}

export default function ProviderDashboard() {
  const router = useRouter()
  const [user, setUser] = useState<User | null>(null)
  const [patients, setPatients] = useState<Patient[]>([])
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null)
  const [patientMetrics, setPatientMetrics] = useState<Metric[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState('')
  const [isAddingPatient, setIsAddingPatient] = useState(false)
  const [patientEmail, setPatientEmail] = useState('')

  useEffect(() => {
    const getUserInfo = async () => {
      try {
        const response = await fetch('/api/user/profile')
        if (!response.ok) {
          router.push('/auth/login')
          return
        }
        const data = await response.json()
        setUser(data.user)
        await fetchPatients()
      } catch (err) {
        console.error('Error fetching user:', err)
        router.push('/auth/login')
      } finally {
        setIsLoading(false)
      }
    }

    getUserInfo()
  }, [router])

  const fetchPatients = async () => {
    try {
      const response = await fetch('/api/provider/patients')
      if (response.ok) {
        const data = await response.json()
        setPatients(data.patients || [])
      }
    } catch (err) {
      console.error('Error fetching patients:', err)
      setError('Failed to load patients')
    }
  }

  const fetchPatientMetrics = async (patientUserId: string) => {
    try {
      const response = await fetch(`/api/provider/patient/${patientUserId}/metrics`)
      if (response.ok) {
        const data = await response.json()
        setPatientMetrics(data.metrics || [])
      }
    } catch (err) {
      console.error('Error fetching metrics:', err)
      setError('Failed to load metrics')
    }
  }

  const handleSelectPatient = (patient: Patient) => {
    setSelectedPatient(patient)
    fetchPatientMetrics(patient.user_id)
  }

  const handleAddPatient = async () => {
    if (!patientEmail) {
      setError('Please enter a patient email')
      return
    }

    setIsAddingPatient(true)
    try {
      const response = await fetch('/api/provider/add-patient', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ patient_email: patientEmail }),
      })

      if (response.ok) {
        setPatientEmail('')
        await fetchPatients()
        setError('')
      } else {
        const data = await response.json()
        setError(data.error || 'Failed to add patient')
      }
    } catch (err) {
      setError('Error adding patient')
    } finally {
      setIsAddingPatient(false)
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
              <h1 className="text-2xl font-bold text-foreground">Provider Dashboard</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Dr. {user?.full_name}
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
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Patients List */}
          <div className="lg:col-span-1">
            <Card className="bg-card">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>My Patients ({patients.length})</CardTitle>
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button size="sm" variant="outline">
                        <Plus className="h-4 w-4 mr-1" />
                        Add
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Add Patient</DialogTitle>
                        <DialogDescription>
                          Enter the patient&apos;s email address to add them to your patient list
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <Input
                          placeholder="patient@example.com"
                          value={patientEmail}
                          onChange={(e) => setPatientEmail(e.target.value)}
                        />
                        <Button
                          onClick={handleAddPatient}
                          disabled={isAddingPatient}
                          className="w-full"
                        >
                          {isAddingPatient ? 'Adding...' : 'Add Patient'}
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {patients.length === 0 ? (
                    <p className="text-sm text-muted-foreground text-center py-4">
                      No patients yet. Add one to get started.
                    </p>
                  ) : (
                    patients.map((patient) => (
                      <button
                        key={patient.id}
                        onClick={() => handleSelectPatient(patient)}
                        className={`w-full text-left p-3 rounded-lg border transition-colors ${
                          selectedPatient?.id === patient.id
                            ? 'bg-primary/10 border-primary'
                            : 'border-border hover:bg-accent'
                        }`}
                      >
                        <p className="font-medium text-sm">{patient.user.full_name}</p>
                        <p className="text-xs text-muted-foreground">{patient.user.email}</p>
                      </button>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Patient Metrics */}
          <div className="lg:col-span-3">
            {selectedPatient ? (
              <div className="space-y-6">
                <Card className="bg-card">
                  <CardHeader>
                    <CardTitle>{selectedPatient.user.full_name}&apos;s Health Data</CardTitle>
                    <CardDescription>
                      Real-time health metrics from their connected devices
                    </CardDescription>
                  </CardHeader>
                </Card>

                <HealthMetrics metrics={patientMetrics} isLoading={isLoading} />
              </div>
            ) : (
              <Card className="bg-card border-dashed">
                <CardContent className="pt-6 text-center">
                  <p className="text-muted-foreground">
                    Select a patient from the list to view their health metrics
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
