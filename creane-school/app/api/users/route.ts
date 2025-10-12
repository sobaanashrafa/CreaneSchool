import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { createSupabaseServerClient, createSupabaseServiceClient } from '@/lib/supabase/server';

const upsertSchema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1),
  role: z.enum(['admin','teacher','student']),
  class: z.string().optional().nullable(),
  section: z.string().optional().nullable(),
  roll: z.number().int().optional().nullable(),
  legacy_id: z.string().optional().nullable(),
  email: z.string().email().optional(),
  password: z.string().min(6).optional(),
});

export async function GET() {
  const supabase = await createSupabaseServerClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { data: profiles, error } = await supabase.from('users').select('*');
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ users: profiles });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = upsertSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  const service = createSupabaseServiceClient();
  const { data: { session } } = await supabase.auth.getSession();
  if (!session) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

  const { name, role, class: klass, section, roll, legacy_id, email, password, id } = parsed.data;

  if (!id) {
    // create user in auth then insert profile
    if (!email || !password) {
      return NextResponse.json({ error: 'email and password required for new user' }, { status: 400 });
    }
    const { data: signUp, error: signUpError } = await service.auth.admin.createUser({
      email,
      password,
      user_metadata: { name, role, legacy_id, class: klass, section, roll },
      email_confirm: true,
    });
    if (signUpError || !signUp.user) {
      return NextResponse.json({ error: signUpError?.message ?? 'Failed to create user' }, { status: 400 });
    }
    const authId = signUp.user.id;
    const { error: upsertError } = await service.from('users').upsert({
      id: authId,
      name,
      role,
      class: klass ?? null,
      section: section ?? null,
      roll: roll ?? null,
      legacy_id: legacy_id ?? null,
    });
    if (upsertError) return NextResponse.json({ error: upsertError.message }, { status: 400 });
    return NextResponse.json({ ok: true, id: authId });
  } else {
    // update profile only; password change optional
    const { error: updateError } = await service.from('users').update({
      name,
      role,
      class: klass ?? null,
      section: section ?? null,
      roll: roll ?? null,
      legacy_id: legacy_id ?? null,
    }).eq('id', id);
    if (updateError) return NextResponse.json({ error: updateError.message }, { status: 400 });

    if (password) {
      const { error: pwError } = await service.auth.admin.updateUserById(id, { password });
      if (pwError) return NextResponse.json({ error: pwError.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true, id });
  }
}

export async function DELETE(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id');
  if (!id) return NextResponse.json({ error: 'id required' }, { status: 400 });

  const service = createSupabaseServiceClient();
  const { error } = await service.auth.admin.deleteUser(id);
  if (error) return NextResponse.json({ error: error.message }, { status: 400 });
  return NextResponse.json({ ok: true });
}
