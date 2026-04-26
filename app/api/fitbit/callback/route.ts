import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'
import { exchangeFitbitAuthCode, storeFitbitTokens } from '@/lib/fitbit'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const code = searchParams.get('code')
    const state = searchParams.get('state')
    const error = searchParams.get('error')

    // Handle authorization errors
    if (error) {
      return NextResponse.redirect(
        new URL(
          `/patient/dashboard?error=${encodeURIComponent(error)}`,
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        )
      )
    }

    if (!code || !state) {
      return NextResponse.redirect(
        new URL(
          '/patient/dashboard?error=Invalid authorization response',
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        )
      )
    }

    // Get user from auth token
    const token = request.cookies.get('auth_token')?.value

    if (!token) {
      return NextResponse.redirect(
        new URL(
          '/auth/login?error=Session expired',
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        )
      )
    }

    const decoded = verifyToken(token)
    if (!decoded) {
      return NextResponse.redirect(
        new URL(
          '/auth/login?error=Invalid session',
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        )
      )
    }

    // Get code verifier from session storage (passed via query param or cookie)
    const codeVerifier = request.cookies.get('fitbit_code_verifier')?.value || ''

    if (!codeVerifier) {
      return NextResponse.redirect(
        new URL(
          '/patient/dashboard?error=Code verifier not found',
          process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
        )
      )
    }

    // Exchange authorization code for access token
    const tokenResponse = await exchangeFitbitAuthCode(code, codeVerifier)

    // Store Fitbit tokens in database
    await storeFitbitTokens(
      decoded.userId,
      tokenResponse.access_token,
      tokenResponse.refresh_token,
      tokenResponse.expires_in,
      tokenResponse.user_id,
      'oauth'
    )

    // Redirect to dashboard with success message
    const response = NextResponse.redirect(
      new URL(
        '/patient/dashboard?fitbit=connected',
        process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      )
    )

    // Clear code verifier
    response.cookies.delete('fitbit_code_verifier')
    response.cookies.delete('fitbit_state')

    return response
  } catch (error) {
    console.error('Error in Fitbit callback:', error)

    return NextResponse.redirect(
      new URL(
        `/patient/dashboard?error=${encodeURIComponent('Failed to connect Fitbit')}`,
        process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      )
    )
  }
}
