import { NextRequest, NextResponse } from 'next/server'
import { generateFitbitAuthUrl } from '@/lib/fitbit'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const state = searchParams.get('state')
    const codeChallenge = searchParams.get('code_challenge')

    if (!state || !codeChallenge) {
      return NextResponse.json(
        { error: 'Missing state or code_challenge' },
        { status: 400 }
      )
    }

    // Generate Fitbit OAuth URL
    const fitbitAuthUrl = generateFitbitAuthUrl(state, codeChallenge)

    return NextResponse.redirect(fitbitAuthUrl)
  } catch (error) {
    console.error('Error generating Fitbit auth URL:', error)
    return NextResponse.json(
      { error: 'Failed to generate auth URL' },
      { status: 500 }
    )
  }
}
