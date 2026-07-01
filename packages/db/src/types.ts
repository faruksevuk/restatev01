/**
 * Generated Supabase types (placeholder for M0).
 *
 * Regenerate against the live project with:
 *   supabase gen types typescript --project-id <ref> --schema public > src/types.ts
 *
 * M0 only needs the `health()` RPC; real tables land in M1.
 */
export type Database = {
  public: {
    Tables: Record<string, never>;
    Views: Record<string, never>;
    Functions: {
      health: {
        Args: Record<string, never>;
        Returns: string;
      };
    };
    Enums: Record<string, never>;
    CompositeTypes: Record<string, never>;
  };
};
