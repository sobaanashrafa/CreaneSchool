import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  class: z.string(),
  section: z.string(),
  day_of_week: z.number().int().min(1).max(7),
  period: z.number().int().min(1).max(12),
  subject: z.string(),
  teacher_id: z.string().uuid().nullable().optional(),
  room: z.string().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const klass = searchParams.get('class');
  const section = searchParams.get('section');
  const supabase = await createSupabaseServerClient();
  let query = supabase.from('timetable').select('*').order('day_of_week').order('period');
  if (klass) query = query.eq('class', klass);
  if (section) query = query.eq('section', section);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ timetable: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { id, ...rest } = parsed.data;
  if (id) {
    const { error } = await supabase.from('timetable').update(rest).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, id });
  } else {
    const { data, error } = await supabase.from('timetable').insert(rest).select('id').single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, id: data.id });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('timetable').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
