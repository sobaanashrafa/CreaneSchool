import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const markSchema = z.object({
  date: z.string(), // ISO date
  class: z.string().optional(),
  section: z.string().optional(),
  records: z.array(z.object({
    student_id: z.string().uuid(),
    status: z.enum(['present','absent'])
  }))
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const from = searchParams.get('from');
  const to = searchParams.get('to');
  const student_id = searchParams.get('student_id');

  const supabase = await createSupabaseServerClient();
  let query = supabase.from('attendance').select('*').order('date');
  if (from) query = query.gte('date', from);
  if (to) query = query.lte('date', to);
  if (student_id) query = query.eq('student_id', student_id);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ attendance: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = markSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });

  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { date, records } = parsed.data;
  const upserts = records.map((r) => ({ ...r, date, marked_by: session.user.id }));
  const { error } = await supabase.from('attendance').upsert(upserts, { onConflict: 'student_id,date' });
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
