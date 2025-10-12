"use client";

import useSWR from 'swr';
import type { Notice } from '@/lib/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function AdminNoticesPage() {
  const { data, mutate } = useSWR<{ notices: Notice[] }>('/api/notices', fetcher);
  const [audience, setAudience] = useState('all');
  const [content, setContent] = useState('');

  async function postNotice() {
    const res = await fetch('/api/notices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audience, content }) });
    if (res.ok) { setContent(''); setAudience('all'); mutate(); }
  }

  async function remove(id: string) {
    const res = await fetch(`/api/notices?id=${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Notices</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Post Notice</div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-3 gap-3">
            <input className="rounded-xl border px-3 py-2" value={audience} onChange={e=>setAudience(e.target.value)} placeholder="Audience (all or class)" />
            <input className="rounded-xl border px-3 py-2 sm:col-span-2" value={content} onChange={e=>setContent(e.target.value)} placeholder="Content" />
          </div>
          <div className="mt-3">
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={postNotice}>Post</button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">All Notices</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data?.notices?.map((n) => (
              <div key={n.id} className="rounded-xl border p-3">
                <div className="text-sm opacity-80">{new Date(n.created_at).toLocaleString()}</div>
                <div className="font-medium">{n.content}</div>
                <div className="text-sm">Audience: {n.audience}</div>
                <div className="mt-2">
                  <button className="text-red-600" onClick={()=>remove(n.id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
