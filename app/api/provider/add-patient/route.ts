import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, logAudit } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
  try {
    const token = request.cookies.get('auth_token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    const { patient_email } = await request.json()

    if (!patient_email) {
      return NextResponse.json(
        { error: 'Patient email is required' },
        { status: 400 }
      )
    }

    // Get provider
    const { data: provider, error: providerError } = await supabaseAdmin
      .from('providers')
      .select('id')
      .eq('user_id', decoded.userId)
      .single()

    if (providerError || !provider) {
      return NextResponse.json(
        { error: 'Provider profile not found' },
        { status: 404 }
      )
    }

    // Find patient by email
    const { data: patient_user, error: userError } = await supabaseAdmin
      .from('users')
      .select('id')
      .eq('email', patient_email)
      .eq('role', 'patient')
      .single()

    if (userError || !patient_user) {
      return NextResponse.json(
        { error: 'Patient not found' },
        { status: 404 }
      )
    }

    // Get patient profile
    const { data: patient, error: patientError } = await supabaseAdmin
      .from('patients')
      .select('id')
      .eq('user_id', patient_user.id)
      .single()

    if (patientError || !patient) {
      return NextResponse.json(
        { error: 'Patient profile not found' },
        { status: 404 }
      )
    }

    // Check if relationship already exists
    const { data: existing } = await supabaseAdmin
      .from('doctor_patient_relationships')
      .select('id')
      .eq('provider_id', provider.id)
      .eq('patient_id', patient.id)
      .single()

    if (existing) {
      return NextResponse.json(
        { error: 'Patient already added' },
        { status: 409 }
      )
    }

    // Create relationship
    const { data: relationship, error: relError } = await supabaseAdmin
      .from('doctor_patient_relationships')
      .insert([
        {
          provider_id: provider.id,
          patient_id: patient.id,
          status: 'active',
        },
      ])
      .select()
      .single()

    if (relError) throw relError

    // Log audit
    await logAudit(
      decoded.userId,
      'PATIENT_ADDED',
      'doctor_patient_relationships',
      relationship.id,
      { patient_id: patient.id },
      request.ip
    )

    return NextResponse.json(
      {
        message: 'Patient added successfully',
        relationship,
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error adding patient:', error)
    return NextResponse.json(
      { error: 'Failed to add patient' },
      { status: 500 }
    )
  }
}
