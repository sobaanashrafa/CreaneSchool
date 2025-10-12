"use client";

import useSWR from 'swr';
import type { UserProfile } from '@/lib/types';
import { useMemo, useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function TeacherAttendancePage() {
  const todayISO = useMemo(() => new Date().toISOString().slice(0,10), []);
  const [date, setDate] = useState(todayISO);
  const { data: roster } = useSWR<{ students: UserProfile[] }>('/api/roster', fetcher);
  const students = (roster?.students ?? []);
  const [statusMap, setStatusMap] = useState<Record<string, 'present' | 'absent'>>({});
  const [saving, setSaving] = useState(false);

  async function save() {
    setSaving(true);
    const records = students.map((s) => ({ student_id: s.id, status: statusMap[s.id] ?? 'present' }));
    const res = await fetch('/api/attendance', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ date, records }) });
    setSaving(false);
    if (res.ok) alert('Attendance saved');
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Mark Attendance</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Date</div>
        </CardHeader>
        <CardContent>
          <input type="date" className="rounded-xl border px-3 py-2" value={date} onChange={e=>setDate(e.target.value)} />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">Students</div>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {students.map((s) => (
              <label key={s.id} className="flex items-center justify-between rounded-xl border p-3">
                <span>{s.name}</span>
                <div className="flex items-center gap-4">
                  <span className="text-sm">Present</span>
                  <input type="checkbox" checked={(statusMap[s.id] ?? 'present') === 'present'} onChange={e=>setStatusMap(m=>({...m,[s.id]: e.target.checked ? 'present' : 'absent'}))} />
                </div>
              </label>
            ))}
          </div>
          <div className="mt-4">
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={save} disabled={saving}>{saving? 'Saving...' : 'Save Attendance'}</button>
          </div>
        </CardContent>
      </Card>
    </main>
  );
}
