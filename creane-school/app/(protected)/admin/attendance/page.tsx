"use client";

import useSWR from 'swr';
import type { AttendanceRecord } from '@/lib/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function AdminAttendancePage() {
  const [from, setFrom] = useState('');
  const [to, setTo] = useState('');
  const [studentId, setStudentId] = useState('');
  const { data, mutate } = useSWR<{ attendance: AttendanceRecord[] }>(() => {
    const params = new URLSearchParams();
    if (from) params.set('from', from);
    if (to) params.set('to', to);
    if (studentId) params.set('student_id', studentId);
    return `/api/attendance?${params.toString()}`;
  }, fetcher);

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Attendance Reports</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Filters</div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-4 gap-3">
            <input type="date" className="rounded-xl border px-3 py-2" value={from} onChange={e=>setFrom(e.target.value)} />
            <input type="date" className="rounded-xl border px-3 py-2" value={to} onChange={e=>setTo(e.target.value)} />
            <input placeholder="Student ID (UUID)" className="rounded-xl border px-3 py-2" value={studentId} onChange={e=>setStudentId(e.target.value)} />
            <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={()=>mutate()}>Refresh</button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="font-medium">Results</div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="min-w-full text-sm">
              <thead>
                <tr className="text-left">
                  <th className="p-2">Date</th>
                  <th className="p-2">Student</th>
                  <th className="p-2">Status</th>
                </tr>
              </thead>
              <tbody>
                {data?.attendance?.map((a) => (
                  <tr key={a.id} className="border-t">
                    <td className="p-2">{a.date}</td>
                    <td className="p-2">{a.student_id}</td>
                    <td className="p-2 capitalize">{a.status}</td>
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
