"use client";

import useSWR from 'swr';
import type { HomeworkItem } from '@/lib/types';
import { useRef, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function TeacherHomeworkPage() {
  const { data, mutate } = useSWR<{ homework: HomeworkItem[] }>('/api/homework', fetcher);
  const [form, setForm] = useState({ class: '', section: '', subject: '', content: '', file_url: '' });
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function save() {
    let file_url = form.file_url;
    const file = fileRef.current?.files?.[0];
    if (file) {
      const fd = new FormData();
      fd.set('file', file);
      const up = await fetch('/api/upload', { method: 'POST', body: fd });
      const upJson = await up.json();
      if (up.ok) file_url = upJson.url;
    }
    const res = await fetch('/api/homework', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...form, file_url }) });
    if (res.ok) { setForm({ class: '', section: '', subject: '', content: '', file_url: '' }); if (fileRef.current) fileRef.current.value = ''; mutate(); }
  }

  async function remove(id: string) {
    const res = await fetch(`/api/homework?id=${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Homework</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Post Homework</div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-4 gap-3">
            <input placeholder="Class" className="rounded-xl border px-3 py-2" value={form.class} onChange={e=>setForm(f=>({...f,class:e.target.value}))} />
            <input placeholder="Section" className="rounded-xl border px-3 py-2" value={form.section} onChange={e=>setForm(f=>({...f,section:e.target.value}))} />
            <input placeholder="Subject" className="rounded-xl border px-3 py-2" value={form.subject} onChange={e=>setForm(f=>({...f,subject:e.target.value}))} />
            <input placeholder="Content" className="rounded-xl border px-3 py-2 sm:col-span-2" value={form.content} onChange={e=>setForm(f=>({...f,content:e.target.value}))} />
            <input type="file" ref={fileRef} className="rounded-xl border px-3 py-2 sm:col-span-2" />
          </div>
          <div className="mt-3">
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={save}>Post</button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">Recent Homework</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data?.homework?.map((h) => (
              <div key={h.id} className="rounded-xl border p-3">
                <div className="text-sm opacity-80">{new Date(h.created_at).toLocaleString()}</div>
                <div className="font-medium">Class {h.class}-{h.section} · {h.subject}</div>
                <div className="text-sm">{h.content}</div>
                <div className="mt-2">
                  <button className="text-red-600" onClick={()=>remove(h.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
