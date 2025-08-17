import { createClient } from '@supabase/supabase-js'

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
    flowType: 'pkce'
  }
})

// Database types (auto-generated from Supabase CLI)
export interface Database {
  public: {
    Tables: {
      users: {
        Row: {
          id: string
          email: string
          role: 'youth' | 'business' | 'university' | 'guardian'
          created_at: string
          updated_at: string
          is_verified: boolean
          last_active: string
        }
        Insert: {
          id: string
          email: string
          role: 'youth' | 'business' | 'university' | 'guardian'
          created_at?: string
          updated_at?: string
          is_verified?: boolean
          last_active?: string
        }
        Update: {
          id?: string
          email?: string
          role?: 'youth' | 'business' | 'university' | 'guardian'
          created_at?: string
          updated_at?: string
          is_verified?: boolean
          last_active?: string
        }
      }
      profiles: {
        Row: {
          id: string
          first_name: string
          last_name: string
          avatar_url: string | null
          bio: string | null
          location: string | null
          phone: string | null
          date_of_birth: string | null
          linkedin_url: string | null
          github_url: string | null
          portfolio_url: string | null
          website_url: string | null
          skills: string[] | null
          experience_level: 'beginner' | 'intermediate' | 'advanced' | null
          availability: 'internship' | 'part_time' | 'project_based' | 'full_time' | null
          is_remote_ready: boolean
          hourly_rate_min: number | null
          hourly_rate_max: number | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          first_name: string
          last_name: string
          avatar_url?: string | null
          bio?: string | null
          location?: string | null
          phone?: string | null
          date_of_birth?: string | null
          linkedin_url?: string | null
          github_url?: string | null
          portfolio_url?: string | null
          website_url?: string | null
          skills?: string[] | null
          experience_level?: 'beginner' | 'intermediate' | 'advanced' | null
          availability?: 'internship' | 'part_time' | 'project_based' | 'full_time' | null
          is_remote_ready?: boolean
          hourly_rate_min?: number | null
          hourly_rate_max?: number | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          first_name?: string
          last_name?: string
          avatar_url?: string | null
          bio?: string | null
          location?: string | null
          phone?: string | null
          date_of_birth?: string | null
          linkedin_url?: string | null
          github_url?: string | null
          portfolio_url?: string | null
          website_url?: string | null
          skills?: string[] | null
          experience_level?: 'beginner' | 'intermediate' | 'advanced' | null
          availability?: 'internship' | 'part_time' | 'project_based' | 'full_time' | null
          is_remote_ready?: boolean
          hourly_rate_min?: number | null
          hourly_rate_max?: number | null
          created_at?: string
          updated_at?: string
        }
      }
      projects: {
        Row: {
          id: string
          user_id: string
          title: string
          description: string | null
          project_type: 'personal' | 'academic' | 'professional' | 'competition'
          technologies: string[] | null
          start_date: string | null
          end_date: string | null
          project_url: string | null
          github_url: string | null
          demo_url: string | null
          images: string[] | null
          video_url: string | null
          challenges_faced: string | null
          solutions_implemented: string | null
          outcomes_achieved: string | null
          is_featured: boolean
          view_count: number
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          title: string
          description?: string | null
          project_type: 'personal' | 'academic' | 'professional' | 'competition'
          technologies?: string[] | null
          start_date?: string | null
          end_date?: string | null
          project_url?: string | null
          github_url?: string | null
          demo_url?: string | null
          images?: string[] | null
          video_url?: string | null
          challenges_faced?: string | null
          solutions_implemented?: string | null
          outcomes_achieved?: string | null
          is_featured?: boolean
          view_count?: number
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          title?: string
          description?: string | null
          project_type?: 'personal' | 'academic' | 'professional' | 'competition'
          technologies?: string[] | null
          start_date?: string | null
          end_date?: string | null
          project_url?: string | null
          github_url?: string | null
          demo_url?: string | null
          images?: string[] | null
          video_url?: string | null
          challenges_faced?: string | null
          solutions_implemented?: string | null
          outcomes_achieved?: string | null
          is_featured?: boolean
          view_count?: number
          created_at?: string
        }
      }
      bookmarks: {
        Row: {
          id: string
          user_id: string
          bookmarked_user_id: string
          notes: string | null
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          bookmarked_user_id: string
          notes?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          bookmarked_user_id?: string
          notes?: string | null
          created_at?: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      [_ in never]: never
    }
  }
}

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row']
export type Inserts<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert']
export type Updates<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update']