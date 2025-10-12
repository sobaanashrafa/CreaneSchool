"use client";

import useSWR from 'swr';
import type { Notice } from '@/lib/types';
import { useRef, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function TeacherNoticesPage() {
  const { data, mutate } = useSWR<{ notices: Notice[] }>('/api/notices', fetcher);
  const [audience, setAudience] = useState('all');
  const [content, setContent] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);

  async function postNotice() {
    let file_url: string | undefined;
    const file = fileRef.current?.files?.[0];
    if (file) {
      const fd = new FormData();
      fd.set('file', file);
      const up = await fetch('/api/upload', { method: 'POST', body: fd });
      const upJson = await up.json();
      if (up.ok) file_url = upJson.url;
    }
    const res = await fetch('/api/notices', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ audience, content, file_url }) });
    if (res.ok) { setContent(''); setAudience('all'); mutate(); }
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
            <input type="file" ref={fileRef} className="rounded-xl border px-3 py-2 sm:col-span-2" />
          </div>
          <div className="mt-3">
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={postNotice}>Post</button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">Recent Notices</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data?.notices?.map((n) => (
              <div key={n.id} className="rounded-xl border p-3">
                <div className="text-sm opacity-80">{new Date(n.created_at).toLocaleString()}</div>
                <div className="font-medium">{n.content}</div>
                <div className="text-sm">Audience: {n.audience}</div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
