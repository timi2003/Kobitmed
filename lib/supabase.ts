import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || ''
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || ''

export const supabase = createClient(supabaseUrl, supabaseKey)

// Server-side Supabase client with service role key for admin operations
export const supabaseAdmin = createClient(
  supabaseUrl,
  process.env.SUPABASE_SERVICE_ROLE_KEY || ''
)

export type Database = {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          password_hash: string
          full_name: string
          role: 'patient' | 'provider' | 'admin'
          avatar_url: string | null
          created_at: string
          updated_at: string
          last_login: string | null
          is_active: boolean
        }
        Insert: Omit<Database['public']['Tables']['users']['Row'], 'id' | 'created_at' | 'updated_at'>
      }
      patients: {
        Row: {
          id: string
          user_id: string
          date_of_birth: string | null
          gender: string | null
          blood_type: string | null
          medical_conditions: string | null
          allergies: string | null
          emergency_contact_name: string | null
          emergency_contact_phone: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['patients']['Row'], 'id' | 'created_at' | 'updated_at'>
      }
      providers: {
        Row: {
          id: string
          user_id: string
          license_number: string
          specialization: string | null
          clinic_name: string | null
          clinic_address: string | null
          phone_number: string | null
          bio: string | null
          verified: boolean
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['providers']['Row'], 'id' | 'created_at' | 'updated_at'>
      }
      health_metrics: {
        Row: {
          id: string
          user_id: string
          metric_type: string
          value: number
          unit: string | null
          recorded_at: string
          source: string | null
          metadata: Record<string, any> | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['health_metrics']['Row'], 'id' | 'created_at'>
      }
      fitbit_tokens: {
        Row: {
          id: string
          user_id: string
          access_token: string
          refresh_token: string
          expires_at: string
          scope: string | null
          token_type: string | null
          connection_method: string | null
          fitbit_user_id: string | null
          last_synced: string | null
          created_at: string
          updated_at: string
        }
        Insert: Omit<Database['public']['Tables']['fitbit_tokens']['Row'], 'id' | 'created_at' | 'updated_at'>
      }
      audit_logs: {
        Row: {
          id: string
          user_id: string | null
          action: string
          resource_type: string | null
          resource_id: string | null
          changes: Record<string, any> | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: Omit<Database['public']['Tables']['audit_logs']['Row'], 'id' | 'created_at'>
      }
    }
  }
}
