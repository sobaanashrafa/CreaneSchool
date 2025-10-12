"use client";

import useSWR from 'swr';
import type { HomeworkItem } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function StudentHomeworkPage() {
  const { data } = useSWR<{ homework: HomeworkItem[] }>('/api/homework', fetcher);
  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Homework</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Recent</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {data?.homework?.map((h) => (
              <div key={h.id} className="rounded-xl border p-3">
                <div className="text-sm opacity-80">{new Date(h.created_at).toLocaleString()}</div>
                <div className="font-medium">Class {h.class}-{h.section} · {h.subject}</div>
                <div className="text-sm">{h.content}</div>
                {h.file_url && <a className="text-blue-600 underline" href={h.file_url} target="_blank" rel="noreferrer">Download</a>}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
