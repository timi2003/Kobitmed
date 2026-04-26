import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { getFitbitTokens } from '@/lib/fitbit'

export async function GET(request: NextRequest) {
  try {
    // Get user from auth token
    const authHeader = request.headers.get('authorization')
    const token = authHeader?.replace('Bearer ', '') || request.cookies.get('auth_token')?.value

    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      )
    }

    // Check if user has Fitbit tokens
    const fitbitTokens = await getFitbitTokens(decoded.userId)

    return NextResponse.json({
      connected: !!fitbitTokens,
      lastSynced: fitbitTokens?.last_synced || null,
      connectionMethod: fitbitTokens?.connection_method || null,
    })
  } catch (error) {
    console.error('Error checking Fitbit status:', error)
    return NextResponse.json(
      { error: 'Failed to check status' },
      { status: 500 }
    )
  }
}
