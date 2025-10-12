"use client";

import useSWR from 'swr';
import type { AttendanceRecord } from '@/lib/types';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function StudentAttendancePage() {
  const { data } = useSWR<{ attendance: AttendanceRecord[] }>('/api/attendance', fetcher);
  const today = new Date().toISOString().slice(0,10);
  const todayRecord = data?.attendance?.find((a) => a.date === today);
  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Today&apos;s Attendance</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Status</div>
        </CardHeader>
        <CardContent>
          <div className="text-lg">{todayRecord ? todayRecord.status.toUpperCase() : 'Not marked yet'}</div>
        </CardContent>
      </Card>
    </main>
  );
}
