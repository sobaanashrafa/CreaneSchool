"use client";

import useSWR from 'swr';
import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import type { SchoolClass, UserProfile } from '@/lib/types';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function AdminClassesPage() {
  const { data, mutate } = useSWR<{ classes: SchoolClass[] }>('/api/classes', fetcher);
  const { data: userData } = useSWR<{ users: UserProfile[] }>('/api/users', fetcher);
  const teachers = useMemo<UserProfile[]>(() => (userData?.users ?? []).filter((u) => u.role === 'teacher'), [userData]);
  const [form, setForm] = useState({ class_name: '', section: '', subjects: '' });

  async function save() {
    const payload = {
      class_name: form.class_name,
      section: form.section,
      subjects: form.subjects.split(',').map(s=>s.trim()).filter(Boolean)
    };
    const res = await fetch('/api/classes', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (res.ok) { setForm({ class_name: '', section: '', subjects: '' }); mutate(); }
  }

  async function remove(id: string) {
    if (!confirm('Delete class?')) return;
    const res = await fetch(`/api/classes?id=${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Classes</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Create Class</div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            <input placeholder="Class (e.g. 10)" className="rounded-xl border px-3 py-2" value={form.class_name} onChange={e=>setForm(f=>({...f,class_name:e.target.value}))} />
            <input placeholder="Section (e.g. A)" className="rounded-xl border px-3 py-2" value={form.section} onChange={e=>setForm(f=>({...f,section:e.target.value}))} />
            <input placeholder="Subjects (comma separated)" className="rounded-xl border px-3 py-2" value={form.subjects} onChange={e=>setForm(f=>({...f,subjects:e.target.value}))} />
          </div>
          <div className="mt-4 flex gap-3">
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={save}>Save</button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">All Classes</div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {data?.classes?.map((c) => (
              <div key={c.id} className="rounded-xl border p-3 space-y-2">
                <div className="font-medium">Class {c.class_name}-{c.section}</div>
                <div className="text-sm opacity-80">Subjects: {c.subjects?.join(', ')}</div>
                <div className="text-sm opacity-80">Assigned: {teachers.find((t)=>t.id===c.assigned_teacher_id)?.name ?? '—'}</div>
                <div className="grid grid-cols-1 gap-2">
                  <select className="rounded-xl border px-3 py-2" value={c.assigned_teacher_id ?? ''} onChange={async e=>{
                    const assigned_teacher_id = e.target.value || null;
                    await fetch('/api/classes',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...c, subjects:c.subjects, assigned_teacher_id})});
                    mutate();
                  }}>
                    <option value="">Unassigned</option>
                    {teachers.map((t)=> (
                      <option key={t.id} value={t.id}>{t.name}</option>
                    ))}
                  </select>
                </div>
                <div className="mt-2 flex gap-3">
                  <button className="text-red-600" onClick={()=>remove(c.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
