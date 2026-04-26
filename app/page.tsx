import Link from 'next/link'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Heart, Users, Lock, BarChart3 } from 'lucide-react'

export const metadata = {
  title: 'Telemedicine Platform - Health Monitoring with Fitbit Integration',
  description: 'Track your health metrics from Fitbit wearables and connect with healthcare providers',
}

export default function Home() {
  return (
    <div className="min-h-screen bg-background">
      {/* Navigation */}
      <nav className="border-b border-border bg-card sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Heart className="h-6 w-6 text-primary" />
            <span className="text-xl font-bold text-foreground">TeleMed</span>
          </div>
          <div className="flex gap-4">
            <Link href="/auth/login">
              <Button variant="outline">Sign In</Button>
            </Link>
            <Link href="/auth/register">
              <Button className="bg-primary">Sign Up</Button>
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-6">
            Smart Health Monitoring Made Simple
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-2xl mx-auto">
            Connect your Fitbit smartwatch, track your vital signs, and connect with healthcare providers
            all in one secure platform.
          </p>
          <div className="flex gap-4 justify-center">
            <Link href="/auth/register">
              <Button size="lg" className="bg-primary">
                Get Started
              </Button>
            </Link>
            <Button size="lg" variant="outline">
              Learn More
            </Button>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 bg-card/50 rounded-lg">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">
          Powerful Features
        </h2>
        <div className="grid md:grid-cols-2 gap-8">
          <Card className="bg-card border-border">
            <CardHeader>
              <Heart className="h-8 w-8 text-primary mb-4" />
              <CardTitle>Real-time Health Tracking</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Automatically sync heart rate, sleep patterns, blood oxygen levels, and temperature
                from your Fitbit device.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <Users className="h-8 w-8 text-primary mb-4" />
              <CardTitle>Connect with Providers</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Share your health data securely with healthcare providers for remote monitoring
                and consultations.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <BarChart3 className="h-8 w-8 text-primary mb-4" />
              <CardTitle>Visualized Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                View detailed charts and trends of your health metrics over time to understand
                your wellness journey.
              </CardDescription>
            </CardContent>
          </Card>

          <Card className="bg-card border-border">
            <CardHeader>
              <Lock className="h-8 w-8 text-primary mb-4" />
              <CardTitle>Bank-level Security</CardTitle>
            </CardHeader>
            <CardContent>
              <CardDescription>
                Your health data is encrypted and stored securely with HIPAA-compliant audit logs
                and access controls.
              </CardDescription>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Supported Metrics Section */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <h2 className="text-3xl font-bold text-foreground text-center mb-12">
          Metrics We Track
        </h2>
        <div className="grid md:grid-cols-3 gap-6">
          {[
            { label: 'Heart Rate', icon: '❤️' },
            { label: 'Sleep Duration', icon: '😴' },
            { label: 'Blood Oxygen', icon: '💨' },
            { label: 'Body Temperature', icon: '🌡️' },
            { label: 'Daily Steps', icon: '👟' },
            { label: 'Heart Rate Variability', icon: '📈' },
          ].map((metric) => (
            <Card key={metric.label} className="bg-card text-center">
              <CardContent className="pt-6">
                <div className="text-4xl mb-4">{metric.icon}</div>
                <h3 className="font-semibold text-foreground">{metric.label}</h3>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border bg-card mt-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 text-center text-muted-foreground">
          <p>&copy; 2026 Telemedicine Platform. All rights reserved.</p>
          <p className="text-sm mt-2">
            This is a demo platform. In production, ensure HIPAA compliance and proper medical oversight.
          </p>
        </div>
      </footer>
    </div>
  )
}
