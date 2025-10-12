"use client";

import useSWR from 'swr';
import type { Notice } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function StudentNoticesPage() {
  const { data } = useSWR<{ notices: Notice[] }>('/api/notices', fetcher);
  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Notices</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Recent</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data?.notices?.map((n) => (
              <div key={n.id} className="rounded-xl border p-3">
                <div className="text-sm opacity-80">{new Date(n.created_at).toLocaleString()}</div>
                <div className="font-medium">{n.content}</div>
                <div className="text-sm">Audience: {n.audience}</div>
                {n.file_url && <a className="text-blue-600 underline" href={n.file_url} target="_blank" rel="noreferrer">Download</a>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
