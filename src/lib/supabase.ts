import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey)

export interface Database {
  public: {
    Tables: {
      sleep_entries: {
        Row: {
          id: string
          user_id: string
          date: string
          bedtime: string
          wake_time: string
          quality: number
          duration: number
          journal?: string
          gratitude?: number[]
          phases?: any
          notes?: string
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          date: string
          bedtime: string
          wake_time: string
          quality: number
          duration?: number
          journal?: string
          gratitude?: number[]
          phases?: any
          notes?: string
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          date?: string
          bedtime?: string
          wake_time?: string
          quality?: number
          duration?: number
          journal?: string
          gratitude?: number[]
          phases?: any
          notes?: string
          created_at?: string
          updated_at?: string
        }
      }
      user_profiles: {
        Row: {
          id: string
          user_id: string
          bedtime_reminder: string
          spotify_connected: boolean
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          bedtime_reminder?: string
          spotify_connected?: boolean
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bedtime_reminder?: string
          spotify_connected?: boolean
          created_at?: string
          updated_at?: string
        }
      }
    }
  }
}
