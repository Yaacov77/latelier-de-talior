import { createClient, type SupabaseClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const cle = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

/** Clé « anon » : publique par conception. La sécurité vient des règles (RLS) de supabase/schema.sql. */
export const supabase: SupabaseClient | null = url && cle ? createClient(url, cle) : null;
export const supabaseConfigure = supabase !== null;
