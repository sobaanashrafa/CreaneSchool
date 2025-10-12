import { redirect } from 'next/navigation';
import { createSupabaseServerClient } from './supabase/server';

export type AppRole = 'admin' | 'teacher' | 'student';

export async function requireSession() {
  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) redirect('/login');
  return session;
}

export async function getUserProfile() {
  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return null;
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', session.user.id)
    .single();
  if (error) return null;
  return data as { id: string; name: string; role: AppRole; class: string | null; section: string | null; roll: number | null; legacy_id: string | null };
}

export async function requireRole(role: AppRole) {
  const profile = await getUserProfile();
  if (!profile) redirect('/login');
  if (profile.role !== role) {
    redirect('/dashboard');
  }
  return profile;
}

export async function redirectToRoleDashboard() {
  const profile = await getUserProfile();
  if (!profile) redirect('/login');
  if (profile.role === 'admin') redirect('/admin');
  if (profile.role === 'teacher') redirect('/teacher');
  if (profile.role === 'student') redirect('/student');
  redirect('/login');
}
