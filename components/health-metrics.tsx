'use client'

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Heart, Moon, Droplet, Thermometer } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'

interface MetricsData {
  id: string
  metric_type: string
  value: number
  unit: string
  recorded_at: string
  source: string
}

interface HealthMetricsProps {
  metrics: MetricsData[]
  isLoading?: boolean
}

const MetricCard = ({ icon: Icon, title, value, unit, lastUpdate }: any) => (
  <Card className="bg-card">
    <CardContent className="pt-6">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-2">
            <Icon className="h-5 w-5 text-primary" />
            <p className="text-sm font-medium text-muted-foreground">{title}</p>
          </div>
          <p className="text-3xl font-bold text-foreground">
            {value} <span className="text-lg font-normal text-muted-foreground">{unit}</span>
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Last updated: {lastUpdate}
          </p>
        </div>
      </div>
    </CardContent>
  </Card>
)

export function HealthMetrics({ metrics, isLoading }: HealthMetricsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="bg-card animate-pulse">
            <CardContent className="pt-6">
              <div className="h-24 bg-muted rounded" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  // Group metrics by type
  const metricsByType = metrics.reduce((acc, metric) => {
    const date = new Date(metric.recorded_at).toLocaleDateString()
    if (!acc[metric.metric_type]) {
      acc[metric.metric_type] = []
    }
    acc[metric.metric_type].push({ ...metric, date })
    return acc
  }, {} as Record<string, any[]>)

  const getLatestMetric = (type: string) => {
    const metricsOfType = metricsByType[type]
    return metricsOfType ? metricsOfType[metricsOfType.length - 1] : null
  }

  const heartRateMetric = getLatestMetric('heart_rate')
  const sleepMetric = getLatestMetric('sleep_duration')
  const spo2Metric = getLatestMetric('sp_o2')
  const tempMetric = getLatestMetric('temperature')

  const formatDate = (dateString: string) => {
    const date = new Date(dateString)
    return date.toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2">
        {heartRateMetric && (
          <MetricCard
            icon={Heart}
            title="Heart Rate"
            value={Math.round(heartRateMetric.value)}
            unit={heartRateMetric.unit}
            lastUpdate={formatDate(heartRateMetric.recorded_at)}
          />
        )}
        {sleepMetric && (
          <MetricCard
            icon={Moon}
            title="Sleep Duration"
            value={sleepMetric.value.toFixed(1)}
            unit={sleepMetric.unit}
            lastUpdate={formatDate(sleepMetric.recorded_at)}
          />
        )}
        {spo2Metric && (
          <MetricCard
            icon={Droplet}
            title="Blood Oxygen (SpO₂)"
            value={spo2Metric.value.toFixed(1)}
            unit={spo2Metric.unit}
            lastUpdate={formatDate(spo2Metric.recorded_at)}
          />
        )}
        {tempMetric && (
          <MetricCard
            icon={Thermometer}
            title="Temperature"
            value={tempMetric.value.toFixed(1)}
            unit={tempMetric.unit}
            lastUpdate={formatDate(tempMetric.recorded_at)}
          />
        )}
      </div>

      {metricsByType['heart_rate'] && metricsByType['heart_rate'].length > 1 && (
        <Card className="bg-card">
          <CardHeader>
            <CardTitle>Heart Rate Trend</CardTitle>
            <CardDescription>Last 7 days</CardDescription>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={metricsByType['heart_rate'].slice(-7)}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="#3b82f6"
                  name="Heart Rate (bpm)"
                  strokeWidth={2}
                />
              </LineChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>
      )}

      {!metrics.length && (
        <Card className="bg-card border-dashed">
          <CardContent className="pt-6 text-center">
            <p className="text-muted-foreground">
              No health metrics available. Connect your Fitbit device to start tracking.
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  )
}
