/**
 * Fitbit OAuth and data integration utilities
 * 
 * Note: Fitbit Web API is being deprecated in September 2026.
 * This implementation uses Fitbit OAuth 2.0 with PKCE flow.
 * Plan migration to Google Health API after deprecation.
 */

import { supabaseAdmin } from './supabase'

const FITBIT_CLIENT_ID = process.env.NEXT_PUBLIC_FITBIT_CLIENT_ID || ''
const FITBIT_CLIENT_SECRET = process.env.FITBIT_CLIENT_SECRET || ''
const FITBIT_REDIRECT_URI = process.env.NEXT_PUBLIC_FITBIT_REDIRECT_URI || ''
const FITBIT_API_BASE = 'https://api.fitbit.com/1.1'

/**
 * Generate Fitbit OAuth URL with PKCE
 */
export function generateFitbitAuthUrl(state: string, codeChallenge: string): string {
  const params = new URLSearchParams({
    client_id: FITBIT_CLIENT_ID,
    response_type: 'code',
    scope: 'heartrate sleep temperature',
    redirect_uri: FITBIT_REDIRECT_URI,
    state,
    code_challenge: codeChallenge,
    code_challenge_method: 'S256',
  })

  return `https://www.fitbit.com/oauth2/authorize?${params.toString()}`
}

/**
 * Exchange authorization code for access token
 */
export async function exchangeFitbitAuthCode(
  code: string,
  codeVerifier: string
): Promise<{
  access_token: string
  refresh_token: string
  expires_in: number
  user_id: string
}> {
  const params = new URLSearchParams({
    client_id: FITBIT_CLIENT_ID,
    grant_type: 'authorization_code',
    redirect_uri: FITBIT_REDIRECT_URI,
    code,
    code_verifier: codeVerifier,
  })

  const auth = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString(
    'base64'
  )

  const response = await fetch('https://api.fitbit.com/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${auth}`,
    },
    body: params.toString(),
  })

  if (!response.ok) {
    throw new Error('Failed to exchange Fitbit auth code')
  }

  return response.json()
}

/**
 * Refresh Fitbit access token
 */
export async function refreshFitbitToken(refreshToken: string) {
  const params = new URLSearchParams({
    grant_type: 'refresh_token',
    refresh_token: refreshToken,
  })

  const auth = Buffer.from(`${FITBIT_CLIENT_ID}:${FITBIT_CLIENT_SECRET}`).toString(
    'base64'
  )

  const response = await fetch('https://api.fitbit.com/oauth2/token', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${auth}`,
    },
    body: params.toString(),
  })

  if (!response.ok) {
    throw new Error('Failed to refresh Fitbit token')
  }

  return response.json()
}

/**
 * Store Fitbit tokens in database
 */
export async function storeFitbitTokens(
  userId: string,
  accessToken: string,
  refreshToken: string,
  expiresIn: number,
  fitbitUserId: string,
  connectionMethod: 'oauth' | 'bluetooth' = 'oauth'
) {
  const expiresAt = new Date(Date.now() + expiresIn * 1000).toISOString()

  const { data, error } = await supabaseAdmin
    .from('fitbit_tokens')
    .upsert(
      {
        user_id: userId,
        access_token: accessToken,
        refresh_token: refreshToken,
        expires_at: expiresAt,
        fitbit_user_id: fitbitUserId,
        connection_method: connectionMethod,
        scope: 'heartrate sleep temperature',
        token_type: 'Bearer',
      },
      { onConflict: 'user_id' }
    )
    .select()
    .single()

  if (error) throw error
  return data
}

/**
 * Get Fitbit tokens for user
 */
export async function getFitbitTokens(userId: string) {
  const { data, error } = await supabaseAdmin
    .from('fitbit_tokens')
    .select('*')
    .eq('user_id', userId)
    .single()

  if (error && error.code !== 'PGRST116') {
    // PGRST116 = no rows returned
    throw error
  }

  return data || null
}

/**
 * Fetch heart rate data from Fitbit
 */
export async function fetchFitbitHeartRate(
  userId: string,
  accessToken: string,
  date: string = 'today'
): Promise<any> {
  const response = await fetch(
    `${FITBIT_API_BASE}/user/-/activities/heart/date/${date}/1d.json`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    }
  )

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Fitbit token expired')
    }
    throw new Error('Failed to fetch heart rate data')
  }

  return response.json()
}

/**
 * Fetch sleep data from Fitbit
 */
export async function fetchFitbitSleep(
  userId: string,
  accessToken: string,
  date: string = 'today'
): Promise<any> {
  const response = await fetch(
    `${FITBIT_API_BASE}/user/-/sleep/date/${date}.json`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    }
  )

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Fitbit token expired')
    }
    throw new Error('Failed to fetch sleep data')
  }

  return response.json()
}

/**
 * Fetch SpO2 (blood oxygen) data from Fitbit
 */
export async function fetchFitbitSpO2(
  userId: string,
  accessToken: string,
  date: string = 'today'
): Promise<any> {
  const response = await fetch(
    `${FITBIT_API_BASE}/user/-/spo2/date/${date}.json`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    }
  )

  if (!response.ok) {
    if (response.status === 401) {
      throw new Error('Fitbit token expired')
    }
    throw new Error('Failed to fetch SpO2 data')
  }

  return response.json()
}

/**
 * Sync all health metrics from Fitbit to database
 */
export async function syncFitbitHealthMetrics(
  userId: string,
  accessToken: string,
  date: string = 'today'
) {
  const metrics = []

  try {
    // Fetch heart rate
    const hrData = await fetchFitbitHeartRate(userId, accessToken, date)
    if (hrData['activities-heart'] && hrData['activities-heart'].length > 0) {
      const hr = hrData['activities-heart'][0]
      if (hr.value?.resting_heart_rate) {
        metrics.push({
          user_id: userId,
          metric_type: 'heart_rate',
          value: hr.value.resting_heart_rate,
          unit: 'bpm',
          recorded_at: new Date(hr.dateTime).toISOString(),
          source: 'fitbit',
        })
      }
    }

    // Fetch sleep data
    const sleepData = await fetchFitbitSleep(userId, accessToken, date)
    if (sleepData.sleep && sleepData.sleep.length > 0) {
      const sleep = sleepData.sleep[0]
      metrics.push({
        user_id: userId,
        metric_type: 'sleep_duration',
        value: sleep.duration / 60000, // Convert to hours
        unit: 'hours',
        recorded_at: new Date(sleep.endTime).toISOString(),
        source: 'fitbit',
        metadata: {
          efficiency: sleep.efficiency,
          stages: sleep.stages,
        },
      })
    }

    // Fetch SpO2 data
    try {
      const spo2Data = await fetchFitbitSpO2(userId, accessToken, date)
      if (spo2Data['spo2'] && spo2Data['spo2'].length > 0) {
        const spo2 = spo2Data['spo2'][0]
        if (spo2.value) {
          metrics.push({
            user_id: userId,
            metric_type: 'sp_o2',
            value: spo2.value,
            unit: 'percent',
            recorded_at: new Date(spo2.dateTime).toISOString(),
            source: 'fitbit',
          })
        }
      }
    } catch (error) {
      console.log('SpO2 data not available:', error)
    }

    // Store metrics in database
    if (metrics.length > 0) {
      const { error } = await supabaseAdmin
        .from('health_metrics')
        .insert(metrics)

      if (error) throw error
    }

    // Update last synced time
    await supabaseAdmin
      .from('fitbit_tokens')
      .update({ last_synced: new Date().toISOString() })
      .eq('user_id', userId)

    return metrics
  } catch (error) {
    console.error('Error syncing Fitbit metrics:', error)
    throw error
  }
}
