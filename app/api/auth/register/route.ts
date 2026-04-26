import { NextRequest, NextResponse } from 'next/server'
import { registerUser, logAudit } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    const { email, password, fullName, role = 'patient' } = await request.json()

    // Validation
    if (!email || !password || !fullName) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      )
    }

    if (password.length < 8) {
      return NextResponse.json(
        { error: 'Password must be at least 8 characters' },
        { status: 400 }
      )
    }

    const validRoles = ['patient', 'provider', 'admin']
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: 'Invalid role' },
        { status: 400 }
      )
    }

    const result = await registerUser(email, password, fullName, role)

    // Log audit
    await logAudit(
      result.user.id,
      'USER_REGISTERED',
      'user',
      result.user.id,
      { role },
      request.ip
    )

    const response = NextResponse.json(
      {
        user: {
          id: result.user.id,
          email: result.user.email,
          full_name: result.user.full_name,
          role: result.user.role,
        },
      },
      { status: 201 }
    )

    // Set auth token cookie
    response.cookies.set({
      name: 'auth_token',
      value: result.token,
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60, // 7 days
    })

    return response
  } catch (error) {
    console.error('Registration error:', error)

    if (error instanceof Error && error.message.includes('duplicate key')) {
      return NextResponse.json(
        { error: 'Email already exists' },
        { status: 409 }
      )
    }

    return NextResponse.json(
      { error: 'Registration failed' },
      { status: 500 }
    )
  }
}
