import { NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';

// Returns students for the teacher's assigned classes (simple: all students for now, demo-ready)
export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase.from('users').select('*').eq('role', 'student').order('class').order('section').order('roll');
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ students: data });
}
