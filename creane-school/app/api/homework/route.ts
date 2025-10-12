import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient } from '@/lib/supabase/server';

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  class: z.string(),
  section: z.string(),
  subject: z.string(),
  content: z.string().optional().nullable(),
  file_url: z.string().url().optional().nullable(),
});

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const klass = searchParams.get('class');
  const section = searchParams.get('section');
  const supabase = await createSupabaseServerClient();
  let query = supabase.from('homework').select('*').order('created_at', { ascending: false });
  if (klass) query = query.eq('class', klass);
  if (section) query = query.eq('section', section);
  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ homework: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { id, class: klass, section, subject, content, file_url } = parsed.data;
  if (id) {
    const { error } = await supabase.from('homework').update({ class: klass, section, subject, content, file_url }).eq('id', id);
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, id });
  } else {
    const { data, error } = await supabase.from('homework').insert({ teacher_id: session.user.id, class: klass, section, subject, content, file_url }).select('id').single();
    if (error) return NextResponse.json({ error: error.message }, { status: 400 });
    return NextResponse.json({ ok: true, id: data.id });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });
  const supabase = await createSupabaseServerClient();
  const { error } = await supabase.from('homework').delete().eq('id', id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
