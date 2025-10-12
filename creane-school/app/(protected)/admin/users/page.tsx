"use client";

import useSWR from 'swr';
import type { UserProfile } from '@/lib/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { z } from 'zod';

const schema = z.object({
  id: z.string().uuid().optional(),
  name: z.string().min(1),
  role: z.enum(['admin','teacher','student']).default('student'),
  class: z.string().optional().nullable(),
  section: z.string().optional().nullable(),
  roll: z.coerce.number().int().optional().nullable(),
  legacy_id: z.string().optional().nullable(),
  email: z.string().email(),
  password: z.string().min(6).optional(),
});

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function AdminUsersPage() {
  const { data, mutate } = useSWR<{ users: UserProfile[] }>('/api/users', fetcher);
  const [form, setForm] = useState<z.infer<typeof schema>>({
    name: '', role: 'student', email: ''
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function save() {
    setSaving(true); setError(null);
    const parsed = schema.safeParse(form);
    if (!parsed.success) { setError(parsed.error.issues[0]?.message ?? 'Invalid'); setSaving(false); return; }
    const res = await fetch('/api/users', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(parsed.data) });
    const json = await res.json();
    if (!res.ok) { setError(json.error ?? 'Failed'); setSaving(false); return; }
    setForm({ name: '', role: 'student', email: '' });
    mutate(); setSaving(false);
  }

  async function remove(id: string) {
    if (!confirm('Delete user?')) return;
    const res = await fetch(`/api/users?id=${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Users</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Create / Update User</div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-2 gap-3">
            <input placeholder="Full name" className="rounded-xl border px-3 py-2" value={form.name ?? ''} onChange={e=>setForm(f=>({...f,name:e.target.value}))} />
            <select className="rounded-xl border px-3 py-2" value={form.role} onChange={e=>setForm(f=>({...f,role:e.target.value as 'student'|'teacher'|'admin'}))}>
              <option value="student">Student</option>
              <option value="teacher">Teacher</option>
              <option value="admin">Admin</option>
            </select>
            <input placeholder="Class (e.g. 10)" className="rounded-xl border px-3 py-2" value={form.class ?? ''} onChange={e=>setForm(f=>({...f,class:e.target.value || null}))} />
            <input placeholder="Section (e.g. A)" className="rounded-xl border px-3 py-2" value={form.section ?? ''} onChange={e=>setForm(f=>({...f,section:e.target.value || null}))} />
            <input placeholder="Roll" type="number" className="rounded-xl border px-3 py-2" value={form.roll ?? ''} onChange={e=>setForm(f=>({...f,roll:e.target.value?Number(e.target.value):null}))} />
            <input placeholder="Student ID (legacy)" className="rounded-xl border px-3 py-2" value={form.legacy_id ?? ''} onChange={e=>setForm(f=>({...f,legacy_id:e.target.value || null}))} />
            <input placeholder="Email" className="rounded-xl border px-3 py-2" value={form.email ?? ''} onChange={e=>setForm(f=>({...f,email:e.target.value}))} />
            <input placeholder="Password" type="password" className="rounded-xl border px-3 py-2" value={form.password ?? ''} onChange={e=>setForm(f=>({...f,password:e.target.value}))} />
          </div>
          {error && <div className="text-sm text-red-600 mt-2">{error}</div>}
          <div className="mt-4 flex gap-3">
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={save} disabled={saving}>{saving? 'Saving...' : 'Save'}</button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">All Users</div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="p-2">Name</th>
                  <th className="p-2">Role</th>
                  <th className="p-2">Class</th>
                  <th className="p-2">Section</th>
                  <th className="p-2">Roll</th>
                  <th className="p-2">Email</th>
                  <th className="p-2"></th>
                </tr>
              </thead>
              <tbody>
                {data?.users?.map((u) => (
                  <tr key={u.id} className="border-t">
                    <td className="p-2">{u.name}</td>
                    <td className="p-2 capitalize">{u.role}</td>
                    <td className="p-2">{u.class ?? '-'}</td>
                    <td className="p-2">{u.section ?? '-'}</td>
                    <td className="p-2">{u.roll ?? '-'}</td>
                    <td className="p-2">{/* email lives in auth, not exposed here */}</td>
                    <td className="p-2 text-right">
                      <button className="text-red-600" onClick={()=>remove(u.id)}>Delete</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
