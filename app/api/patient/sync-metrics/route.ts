import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { getFitbitTokens, syncFitbitHealthMetrics, refreshFitbitToken } from '@/lib/fitbit'
import { supabaseAdmin } from '@/lib/supabase'

export async function POST(request: NextRequest) {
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

    // Get Fitbit tokens
    const fitbitTokens = await getFitbitTokens(decoded.userId)

    if (!fitbitTokens) {
      return NextResponse.json(
        { error: 'Fitbit not connected' },
        { status: 400 }
      )
    }

    let accessToken = fitbitTokens.access_token

    // Check if token is expired and refresh if needed
    const expiresAt = new Date(fitbitTokens.expires_at)
    if (expiresAt < new Date()) {
      try {
        const refreshed = await refreshFitbitToken(fitbitTokens.refresh_token)
        accessToken = refreshed.access_token

        // Update tokens in database
        await supabaseAdmin
          .from('fitbit_tokens')
          .update({
            access_token: refreshed.access_token,
            refresh_token: refreshed.refresh_token,
            expires_at: new Date(Date.now() + refreshed.expires_in * 1000).toISOString(),
          })
          .eq('user_id', decoded.userId)
      } catch (error) {
        console.error('Error refreshing Fitbit token:', error)
        return NextResponse.json(
          { error: 'Failed to refresh Fitbit connection' },
          { status: 400 }
        )
      }
    }

    // Sync health metrics from Fitbit
    const metrics = await syncFitbitHealthMetrics(decoded.userId, accessToken)

    return NextResponse.json({
      message: 'Metrics synced successfully',
      metrics,
    })
  } catch (error) {
    console.error('Error syncing metrics:', error)
    return NextResponse.json(
      { error: 'Failed to sync metrics' },
      { status: 500 }
    )
  }
}
