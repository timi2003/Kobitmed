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
    if (!decoded) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 })
    }

    // Get provider id from user id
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

    // Get all patients for this provider
    const { data: relationships, error: relError } = await supabaseAdmin
      .from('doctor_patient_relationships')
      .select(`
        id,
        patient_id,
        patients (
          id,
          user_id,
          users (
            id,
            email,
            full_name
          )
        )
      `)
      .eq('provider_id', provider.id)
      .eq('status', 'active')

    if (relError) throw relError

    // Format response
    const patients = relationships?.map((rel: any) => ({
      id: rel.patients.id,
      user_id: rel.patients.user_id,
      user: rel.patients.users,
    })) || []

    return NextResponse.json({ patients })
  } catch (error) {
    console.error('Error fetching patients:', error)
    return NextResponse.json(
      { error: 'Failed to fetch patients' },
      { status: 500 }
    )
  }
}
