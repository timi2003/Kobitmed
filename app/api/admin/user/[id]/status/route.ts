import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, logAudit } from '@/lib/auth'
import { supabaseAdmin } from '@/lib/supabase'

export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const token = request.cookies.get('auth_token')?.value

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
    }

    const decoded = verifyToken(token)
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 })
    }

    const { is_active } = await request.json()

    if (typeof is_active !== 'boolean') {
      return NextResponse.json(
        { error: 'Invalid status value' },
        { status: 400 }
      )
    }

    const userId = params.id

    // Update user status
    const { data: user, error } = await supabaseAdmin
      .from('users')
      .update({ is_active })
      .eq('id', userId)
      .select()
      .single()

    if (error) throw error

    // Log audit
    await logAudit(
      decoded.userId,
      'USER_STATUS_CHANGED',
      'user',
      userId,
      { is_active },
      request.ip
    )

    return NextResponse.json({
      message: 'User status updated',
      user,
    })
  } catch (error) {
    console.error('Error updating user status:', error)
    return NextResponse.json(
      { error: 'Failed to update user status' },
      { status: 500 }
    )
  }
}
