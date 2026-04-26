import { NextRequest, NextResponse } from 'next/server'
import { verifyToken, logAudit } from '@/lib/auth'

export async function POST(request: NextRequest) {
  try {
    // Get user from auth token
    const token = request.cookies.get('auth_token')?.value

    if (token) {
      const decoded = verifyToken(token)
      if (decoded) {
        // Log audit
        await logAudit(
          decoded.userId,
          'USER_LOGOUT',
          'user',
          decoded.userId,
          undefined,
          request.ip
        )
      }
    }

    const response = NextResponse.json(
      { message: 'Logged out successfully' },
      { status: 200 }
    )

    // Clear auth token cookie
    response.cookies.delete('auth_token')

    return response
  } catch (error) {
    console.error('Logout error:', error)
    return NextResponse.json(
      { error: 'Logout failed' },
      { status: 500 }
    )
  }
}
