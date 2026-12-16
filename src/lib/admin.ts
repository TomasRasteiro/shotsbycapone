import { createSupabaseServerClient } from "@/lib/supabase/server";

export async function getAdminSupabaseClient() {
  const supabase = await createSupabaseServerClient();
  if (!supabase) return null;

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) return null;

  const { data: profile, error: profileError } = await supabase
    .from("administrator_profiles")
    .select("id")
    .eq("user_id", user.id)
    .maybeSingle();

  if (profileError || !profile) return null;

  return supabase;
}
