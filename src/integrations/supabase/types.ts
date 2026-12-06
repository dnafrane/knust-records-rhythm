export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "17.1"
  }
  public: {
    Tables: {
      attendance_records: {
        Row: {
          created_at: string
          created_by: string
          deleted_at: string | null
          id: string
          member_id: string
          present: boolean
          service_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          id?: string
          member_id: string
          present?: boolean
          service_id: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          id?: string
          member_id?: string
          present?: boolean
          service_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "attendance_records_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attendance_records_service_id_fkey"
            columns: ["service_id"]
            isOneToOne: false
            referencedRelation: "attendance_services"
            referencedColumns: ["id"]
          },
        ]
      }
      attendance_services: {
        Row: {
          created_at: string
          created_by: string
          deleted_at: string | null
          id: string
          name: string
          service_date: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          id?: string
          name: string
          service_date: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          id?: string
          name?: string
          service_date?: string
          updated_at?: string
        }
        Relationships: []
      }
      audit_logs: {
        Row: {
          action: string
          created_at: string
          entity: string
          id: string
          previous_values: Json | null
          record_id: string | null
          updated_values: Json | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          entity: string
          id?: string
          previous_values?: Json | null
          record_id?: string | null
          updated_values?: Json | null
          user_id?: string | null
        }
        Update: {
          action?: string
          created_at?: string
          entity?: string
          id?: string
          previous_values?: Json | null
          record_id?: string | null
          updated_values?: Json | null
          user_id?: string | null
        }
        Relationships: []
      }
      events: {
        Row: {
          category: string
          created_at: string
          created_by: string
          deleted_at: string | null
          description: string
          end_time: string | null
          event_date: string
          id: string
          location: string
          name: string
          start_time: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          description?: string
          end_time?: string | null
          event_date: string
          id?: string
          location: string
          name: string
          start_time: string
          status?: string
          updated_at?: string
        }
        Update: {
          category?: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          description?: string
          end_time?: string | null
          event_date?: string
          id?: string
          location?: string
          name?: string
          start_time?: string
          status?: string
          updated_at?: string
        }
        Relationships: []
      }
      followups: {
        Row: {
          contacted_on: string
          created_at: string
          created_by: string
          deleted_at: string | null
          executive_id: string
          id: string
          member_id: string | null
          method: string
          next_followup: string | null
          notes: string
          outcome: string
          updated_at: string
          visitor_id: string | null
        }
        ComputedFields: never
        Insert: {
          contacted_on: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          executive_id: string
          id?: string
          member_id?: string | null
          method: string
          next_followup?: string | null
          notes?: string
          outcome: string
          updated_at?: string
          visitor_id?: string | null
        }
        Update: {
          contacted_on?: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          executive_id?: string
          id?: string
          member_id?: string | null
          method?: string
          next_followup?: string | null
          notes?: string
          outcome?: string
          updated_at?: string
          visitor_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "followups_executive_id_fkey"
            columns: ["executive_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "followups_member_id_fkey"
            columns: ["member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "followups_visitor_id_fkey"
            columns: ["visitor_id"]
            isOneToOne: false
            referencedRelation: "visitors"
            referencedColumns: ["id"]
          },
        ]
      }
      members: {
        Row: {
          academic_level: string
          assigned_executive_id: string | null
          birthday_day: number
          birthday_month: number
          course: string
          created_at: string
          created_by: string
          deleted_at: string | null
          full_name: string
          hostel: string
          id: string
          last_attendance: string | null
          notes: string
          phone: string
          registered_on: string
          status: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          academic_level: string
          assigned_executive_id?: string | null
          birthday_day: number
          birthday_month: number
          course: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          full_name: string
          hostel: string
          id?: string
          last_attendance?: string | null
          notes?: string
          phone: string
          registered_on?: string
          status?: string
          updated_at?: string
        }
        Update: {
          academic_level?: string
          assigned_executive_id?: string | null
          birthday_day?: number
          birthday_month?: number
          course?: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          full_name?: string
          hostel?: string
          id?: string
          last_attendance?: string | null
          notes?: string
          phone?: string
          registered_on?: string
          status?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "members_assigned_executive_id_fkey"
            columns: ["assigned_executive_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      notifications: {
        Row: {
          category: string
          created_at: string
          dedupe_key: string | null
          description: string
          id: string
          read_at: string | null
          recipient_id: string
          related_id: string | null
          title: string
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          dedupe_key?: string | null
          description: string
          id?: string
          read_at?: string | null
          recipient_id: string
          related_id?: string | null
          title: string
        }
        Update: {
          category?: string
          created_at?: string
          dedupe_key?: string | null
          description?: string
          id?: string
          read_at?: string | null
          recipient_id?: string
          related_id?: string | null
          title?: string
        }
        Relationships: [
          {
            foreignKeyName: "notifications_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          active: boolean
          created_at: string
          full_name: string
          id: string
          preferences: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          created_at?: string
          full_name?: string
          id: string
          preferences?: NonNullable<Json>
        }
        Update: {
          active?: boolean
          created_at?: string
          full_name?: string
          id?: string
          preferences?: NonNullable<Json>
        }
        Relationships: []
      }
      sync_operations: {
        Row: {
          created_at: string
          id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      system_settings: {
        Row: {
          id: string
          inactivity_days: number
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          inactivity_days?: number
          updated_at?: string
        }
        Update: {
          id?: string
          inactivity_days?: number
          updated_at?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      visitors: {
        Row: {
          converted_member_id: string | null
          course: string
          created_at: string
          created_by: string
          deleted_at: string | null
          full_name: string
          hostel: string
          id: string
          notes: string
          phone: string | null
          service: string
          updated_at: string
          visited_on: string
        }
        ComputedFields: never
        Insert: {
          converted_member_id?: string | null
          course?: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          full_name: string
          hostel?: string
          id?: string
          notes?: string
          phone?: string | null
          service: string
          updated_at?: string
          visited_on: string
        }
        Update: {
          converted_member_id?: string | null
          course?: string
          created_at?: string
          created_by?: string
          deleted_at?: string | null
          full_name?: string
          hostel?: string
          id?: string
          notes?: string
          phone?: string | null
          service?: string
          updated_at?: string
          visited_on?: string
        }
        Relationships: [
          {
            foreignKeyName: "visitors_converted_member_id_fkey"
            columns: ["converted_member_id"]
            isOneToOne: false
            referencedRelation: "members"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      daily_fellowship_checks: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      is_executive: { Args: Record<PropertyKey, never>; Returns: boolean }
      is_leader: { Args: Record<PropertyKey, never>; Returns: boolean }
      record_service_attendance: {
        Args: {
          expected_version?: string
          member_ids: string[]
          operation_id: string
          present_ids: string[]
          service_day: string
          service_name: string
        }
        Returns: number
      }
    }
    Enums: {
      app_role: "president" | "vice_coordinator" | "executive"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      app_role: ["president", "vice_coordinator", "executive"],
    },
  },
} as const
