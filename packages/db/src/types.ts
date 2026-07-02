/**
 * Generated Supabase types (M1 schema). Regenerate after migrations with the
 * Supabase MCP generate_typescript_types tool or:
 *   supabase gen types typescript --project-id nulcltqeicgxoszsqjcm --schema public
 *
 * NOTE: keep this in the exact shape postgrest-js expects (incl.
 * __InternalSupabase and full Relationships) or select() rows infer as `never`.
 */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      agents: {
        Row: {
          agency_name: string | null;
          banner_url: string | null;
          bio: string | null;
          brand_color: string | null;
          cert_myk: boolean;
          cert_yetki: boolean;
          created_at: string;
          experience_years: number | null;
          full_name: string;
          id: string;
          instagram: string | null;
          logo_url: string | null;
          phone: string | null;
          regions: string | null;
          slug: string;
          tagline: string | null;
          updated_at: string;
          website_url: string | null;
          whatsapp: string | null;
        };
        Insert: {
          agency_name?: string | null;
          banner_url?: string | null;
          bio?: string | null;
          brand_color?: string | null;
          cert_myk?: boolean;
          cert_yetki?: boolean;
          created_at?: string;
          experience_years?: number | null;
          full_name?: string;
          id: string;
          instagram?: string | null;
          logo_url?: string | null;
          phone?: string | null;
          regions?: string | null;
          slug: string;
          tagline?: string | null;
          updated_at?: string;
          website_url?: string | null;
          whatsapp?: string | null;
        };
        Update: {
          agency_name?: string | null;
          banner_url?: string | null;
          bio?: string | null;
          brand_color?: string | null;
          cert_myk?: boolean;
          cert_yetki?: boolean;
          created_at?: string;
          experience_years?: number | null;
          full_name?: string;
          id?: string;
          instagram?: string | null;
          logo_url?: string | null;
          phone?: string | null;
          regions?: string | null;
          slug?: string;
          tagline?: string | null;
          updated_at?: string;
          website_url?: string | null;
          whatsapp?: string | null;
        };
        Relationships: [];
      };
      analytics_events: {
        Row: {
          agent_id: string | null;
          id: string;
          meta: Json;
          property_id: string | null;
          ts: string;
          type: Database["public"]["Enums"]["analytics_type"];
        };
        Insert: {
          agent_id?: string | null;
          id?: string;
          meta?: Json;
          property_id?: string | null;
          ts?: string;
          type: Database["public"]["Enums"]["analytics_type"];
        };
        Update: {
          agent_id?: string | null;
          id?: string;
          meta?: Json;
          property_id?: string | null;
          ts?: string;
          type?: Database["public"]["Enums"]["analytics_type"];
        };
        Relationships: [
          {
            foreignKeyName: "analytics_events_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "analytics_events_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      appointments: {
        Row: {
          agent_id: string;
          created_at: string;
          id: string;
          phone: string;
          property_id: string;
          slot_at: string;
          status: Database["public"]["Enums"]["appointment_status"];
          visitor_name: string;
        };
        Insert: {
          agent_id: string;
          created_at?: string;
          id?: string;
          phone: string;
          property_id: string;
          slot_at: string;
          status?: Database["public"]["Enums"]["appointment_status"];
          visitor_name: string;
        };
        Update: {
          agent_id?: string;
          created_at?: string;
          id?: string;
          phone?: string;
          property_id?: string;
          slot_at?: string;
          status?: Database["public"]["Enums"]["appointment_status"];
          visitor_name?: string;
        };
        Relationships: [
          {
            foreignKeyName: "appointments_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "appointments_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      feasibility_studies: {
        Row: {
          agent_id: string;
          avg_unit_m2: number | null;
          created_at: string;
          efficiency: number | null;
          emsal: number;
          id: string;
          parcel_m2: number;
          property_id: string | null;
          taks: number | null;
          unit_price_m2: number | null;
        };
        Insert: {
          agent_id: string;
          avg_unit_m2?: number | null;
          created_at?: string;
          efficiency?: number | null;
          emsal: number;
          id?: string;
          parcel_m2: number;
          property_id?: string | null;
          taks?: number | null;
          unit_price_m2?: number | null;
        };
        Update: {
          agent_id?: string;
          avg_unit_m2?: number | null;
          created_at?: string;
          efficiency?: number | null;
          emsal?: number;
          id?: string;
          parcel_m2?: number;
          property_id?: string | null;
          taks?: number | null;
          unit_price_m2?: number | null;
        };
        Relationships: [
          {
            foreignKeyName: "feasibility_studies_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "feasibility_studies_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      jobs: {
        Row: {
          agent_id: string;
          created_at: string;
          error: string | null;
          gpu_minutes: number | null;
          id: string;
          kind: Database["public"]["Enums"]["job_kind"];
          progress: number;
          property_id: string;
          retries: number;
          source_video_url: string | null;
          state: Database["public"]["Enums"]["job_state"];
          updated_at: string;
        };
        Insert: {
          agent_id: string;
          created_at?: string;
          error?: string | null;
          gpu_minutes?: number | null;
          id?: string;
          kind?: Database["public"]["Enums"]["job_kind"];
          progress?: number;
          property_id: string;
          retries?: number;
          source_video_url?: string | null;
          state?: Database["public"]["Enums"]["job_state"];
          updated_at?: string;
        };
        Update: {
          agent_id?: string;
          created_at?: string;
          error?: string | null;
          gpu_minutes?: number | null;
          id?: string;
          kind?: Database["public"]["Enums"]["job_kind"];
          progress?: number;
          property_id?: string;
          retries?: number;
          source_video_url?: string | null;
          state?: Database["public"]["Enums"]["job_state"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "jobs_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "jobs_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      leads: {
        Row: {
          agent_id: string;
          created_at: string;
          id: string;
          kvkk_consent: boolean;
          message: string | null;
          name: string;
          phone: string;
          property_id: string;
          status: Database["public"]["Enums"]["lead_status"];
        };
        Insert: {
          agent_id: string;
          created_at?: string;
          id?: string;
          kvkk_consent?: boolean;
          message?: string | null;
          name: string;
          phone: string;
          property_id: string;
          status?: Database["public"]["Enums"]["lead_status"];
        };
        Update: {
          agent_id?: string;
          created_at?: string;
          id?: string;
          kvkk_consent?: boolean;
          message?: string | null;
          name?: string;
          phone?: string;
          property_id?: string;
          status?: Database["public"]["Enums"]["lead_status"];
        };
        Relationships: [
          {
            foreignKeyName: "leads_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "leads_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      properties: {
        Row: {
          address: string | null;
          agent_id: string;
          area_m2: number | null;
          city: string | null;
          cover_url: string | null;
          created_at: string;
          currency: string;
          description: string | null;
          district: string | null;
          has_tour: boolean;
          id: string;
          lat: number | null;
          lng: number | null;
          price: number | null;
          rooms: string | null;
          slug: string;
          status: Database["public"]["Enums"]["property_status"];
          title: string;
          type: Database["public"]["Enums"]["property_type"];
          updated_at: string;
        };
        Insert: {
          address?: string | null;
          agent_id: string;
          area_m2?: number | null;
          city?: string | null;
          cover_url?: string | null;
          created_at?: string;
          currency?: string;
          description?: string | null;
          district?: string | null;
          has_tour?: boolean;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          price?: number | null;
          rooms?: string | null;
          slug: string;
          status?: Database["public"]["Enums"]["property_status"];
          title: string;
          type?: Database["public"]["Enums"]["property_type"];
          updated_at?: string;
        };
        Update: {
          address?: string | null;
          agent_id?: string;
          area_m2?: number | null;
          city?: string | null;
          cover_url?: string | null;
          created_at?: string;
          currency?: string;
          description?: string | null;
          district?: string | null;
          has_tour?: boolean;
          id?: string;
          lat?: number | null;
          lng?: number | null;
          price?: number | null;
          rooms?: string | null;
          slug?: string;
          status?: Database["public"]["Enums"]["property_status"];
          title?: string;
          type?: Database["public"]["Enums"]["property_type"];
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "properties_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
        ];
      };
      property_media: {
        Row: {
          agent_id: string;
          created_at: string;
          id: string;
          kind: Database["public"]["Enums"]["media_kind"];
          property_id: string;
          sort_order: number;
          url: string;
        };
        Insert: {
          agent_id: string;
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["media_kind"];
          property_id: string;
          sort_order?: number;
          url: string;
        };
        Update: {
          agent_id?: string;
          created_at?: string;
          id?: string;
          kind?: Database["public"]["Enums"]["media_kind"];
          property_id?: string;
          sort_order?: number;
          url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "property_media_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "property_media_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
      tours: {
        Row: {
          agent_id: string;
          created_at: string;
          file_bytes: number | null;
          gaussian_count: number | null;
          id: string;
          job_id: string | null;
          lod_manifest_url: string | null;
          property_id: string;
          qa_status: Database["public"]["Enums"]["qa_status"];
          splat_url: string;
        };
        Insert: {
          agent_id: string;
          created_at?: string;
          file_bytes?: number | null;
          gaussian_count?: number | null;
          id?: string;
          job_id?: string | null;
          lod_manifest_url?: string | null;
          property_id: string;
          qa_status?: Database["public"]["Enums"]["qa_status"];
          splat_url: string;
        };
        Update: {
          agent_id?: string;
          created_at?: string;
          file_bytes?: number | null;
          gaussian_count?: number | null;
          id?: string;
          job_id?: string | null;
          lod_manifest_url?: string | null;
          property_id?: string;
          qa_status?: Database["public"]["Enums"]["qa_status"];
          splat_url?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tours_agent_id_fkey";
            columns: ["agent_id"];
            isOneToOne: false;
            referencedRelation: "agents";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tours_job_id_fkey";
            columns: ["job_id"];
            isOneToOne: false;
            referencedRelation: "jobs";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "tours_property_id_fkey";
            columns: ["property_id"];
            isOneToOne: false;
            referencedRelation: "properties";
            referencedColumns: ["id"];
          },
        ];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      health: {
        Args: Record<PropertyKey, never>;
        Returns: string;
      };
      agent_email_for_property: {
        Args: { p_property_id: string };
        Returns: string;
      };
      claim_job: {
        Args: Record<PropertyKey, never>;
        Returns: Database["public"]["Tables"]["jobs"]["Row"];
      };
    };
    Enums: {
      analytics_type: "page_view" | "tour_open" | "lead" | "share";
      appointment_status: "requested" | "confirmed" | "cancelled";
      job_kind: "splat";
      job_state:
        | "queued"
        | "extracting"
        | "reconstructing"
        | "training"
        | "optimizing"
        | "qa"
        | "ready"
        | "failed";
      lead_status: "new" | "contacted" | "closed";
      media_kind: "photo" | "cover" | "floorplan";
      property_status: "draft" | "published";
      property_type: "konut" | "isyeri" | "arsa";
      qa_status: "pass" | "review" | "fail";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type PublicSchema = Database["public"];

export type Tables<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Row"];
export type TablesInsert<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Insert"];
export type TablesUpdate<T extends keyof PublicSchema["Tables"]> =
  PublicSchema["Tables"][T]["Update"];
export type Enums<T extends keyof PublicSchema["Enums"]> =
  PublicSchema["Enums"][T];
