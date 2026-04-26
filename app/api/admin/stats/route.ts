import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    // Get total users
    const { count: totalUsers } = await supabaseAdmin
      .from('users')
      .select('*', { count: 'exact', head: true })

    // Get total patients
    const { count: totalPatients } = await supabaseAdmin
      .from('patients')
      .select('*', { count: 'exact', head: true })

    // Get total providers
    const { count: totalProviders } = await supabaseAdmin
      .from('providers')
      .select('*', { count: 'exact', head: true })

    // Get total metrics
    const { count: totalMetrics } = await supabaseAdmin
      .from('health_metrics')
      .select('*', { count: 'exact', head: true })

    return NextResponse.json({
      stats: {
        total_users: totalUsers || 0,
        total_patients: totalPatients || 0,
        total_providers: totalProviders || 0,
        total_metrics: totalMetrics || 0,
      },
    })
  } catch (error) {
    console.error('Error fetching stats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch stats' },
      { status: 500 }
    )
  }
}
