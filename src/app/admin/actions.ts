"use server";

import { redirect } from "next/navigation";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";

const loginSchema = z.object({
  email: z.string().trim().email().max(254),
  password: z.string().min(1).max(128),
});

const recoveryRequestSchema = z.object({
  email: z.string().trim().email().max(254),
});

const passwordSchema = z.object({
  password: z.string().min(12).max(128),
  confirmation: z.string().min(12).max(128),
}).refine((value) => value.password === value.confirmation);

export async function login(formData: FormData) {
  const parsed = loginSchema.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });

  if (!parsed.success) redirect("/admin/login?error=1");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/login?error=1");

  const { data, error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error || !data.user) redirect("/admin/login?error=1");

  const { data: profile, error: profileError } = await supabase
    .from("administrator_profiles")
    .select("id")
    .eq("user_id", data.user.id)
    .maybeSingle();

  if (profileError || !profile) {
    await supabase.auth.signOut();
    redirect("/admin/login?error=1");
  }

  redirect("/admin");
}

export async function logout() {
  const supabase = await createSupabaseServerClient();
  if (supabase) await supabase.auth.signOut();
  redirect("/admin/login");
}

export async function requestPasswordReset(formData: FormData) {
  const parsed = recoveryRequestSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) redirect("/admin/forgot-password?sent=1");

  const supabase = await createSupabaseServerClient();
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL;

  if (supabase && siteUrl) {
    await supabase.auth.resetPasswordForEmail(parsed.data.email, {
      redirectTo: `${siteUrl.replace(/\/$/, "")}/auth/confirm?next=/admin/reset-password`,
    });
  }

  redirect("/admin/forgot-password?sent=1");
}

export async function updatePassword(formData: FormData) {
  const parsed = passwordSchema.safeParse({
    password: formData.get("password"),
    confirmation: formData.get("confirmation"),
  });
  if (!parsed.success) redirect("/admin/reset-password?error=1");

  const supabase = await createSupabaseServerClient();
  if (!supabase) redirect("/admin/reset-password?error=1");

  const { data: { user }, error: userError } = await supabase.auth.getUser();
  if (userError || !user) redirect("/admin/reset-password?error=1");

  const { error } = await supabase.auth.updateUser({ password: parsed.data.password });
  if (error) redirect("/admin/reset-password?error=1");

  await supabase.auth.signOut();
  redirect("/admin/login?passwordUpdated=1");
}
