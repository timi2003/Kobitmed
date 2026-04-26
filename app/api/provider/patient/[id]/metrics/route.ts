import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth_token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const patientUserId = params.id

    // Verify provider has access to this patient
    const { data: provider } = await supabaseAdmin
      .from('providers')
      .select('id')
      .eq('user_id', decoded.userId)
      .single()

    if (!provider) {
      return NextResponse.json({ error: 'Provider not found' }, { status: 404 })
    }

    // Check if patient is assigned to this provider
    const { data: patient } = await supabaseAdmin
      .from('patients')
      .select('id')
      .eq('user_id', patientUserId)
      .single()

    if (!patient) {
      return NextResponse.json({ error: 'Patient not found' }, { status: 404 })
    }

    const { data: relationship } = await supabaseAdmin
      .from('doctor_patient_relationships')
      .select('id')
      .eq('provider_id', provider.id)
      .eq('patient_id', patient.id)
      .eq('status', 'active')
      .single()

    if (!relationship) {
      return NextResponse.json(
        { error: 'Access denied' },
        { status: 403 }
      )
    }

    // Fetch patient metrics
    const { data: metrics, error } = await supabaseAdmin
      .from('health_metrics')
      .select('*')
      .eq('user_id', patientUserId)
      .order('recorded_at', { ascending: false })
      .limit(100)

    if (error) throw error

    return NextResponse.json({ metrics: metrics || [] })
  } catch (error) {
    console.error('Error fetching patient metrics:', error)
    return NextResponse.json(
      { error: 'Failed to fetch metrics' },
      { status: 500 }
    )
  }
}
