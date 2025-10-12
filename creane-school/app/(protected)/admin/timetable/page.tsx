"use client";

import useSWR from 'swr';
import type { TimetableRow } from '@/lib/types';
import { useState } from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';

const fetcher = (url: string) => fetch(url).then(r => r.json());

export default function AdminTimetablePage() {
  const [klass, setKlass] = useState('');
  const [section, setSection] = useState('');
  const { data, mutate } = useSWR<{ timetable: TimetableRow[] }>(() => (klass && section ? `/api/timetable?class=${klass}&section=${section}` : null), fetcher);
  const [form, setForm] = useState({ day_of_week: 1, period: 1, subject: '', room: '' });

  async function addRow() {
    if (!klass || !section) return;
    const payload = { class: klass, section, day_of_week: form.day_of_week, period: form.period, subject: form.subject, room: form.room || null };
    const res = await fetch('/api/timetable', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
    if (res.ok) mutate();
  }

  async function remove(id: string) {
    const res = await fetch(`/api/timetable?id=${id}`, { method: 'DELETE' });
    if (res.ok) mutate();
  }

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Timetable</h1>
      <Card>
        <CardHeader>
          <div className="font-medium">Select Class</div>
        </CardHeader>
        <CardContent>
          <div className="grid sm:grid-cols-4 gap-3">
            <input placeholder="Class" className="rounded-xl border px-3 py-2" value={klass} onChange={e=>setKlass(e.target.value)} />
            <input placeholder="Section" className="rounded-xl border px-3 py-2" value={section} onChange={e=>setSection(e.target.value)} />
          </div>
        </CardContent>
      </Card>

      {klass && section && (
        <>
          <Card>
            <CardHeader>
              <div className="font-medium">Add Period</div>
            </CardHeader>
            <CardContent>
              <div className="grid sm:grid-cols-5 gap-3">
                <input type="number" min={1} max={7} placeholder="Day (1-7)" className="rounded-xl border px-3 py-2" value={form.day_of_week} onChange={e=>setForm(f=>({...f, day_of_week: Number(e.target.value)}))} />
                <input type="number" min={1} max={12} placeholder="Period (1-12)" className="rounded-xl border px-3 py-2" value={form.period} onChange={e=>setForm(f=>({...f, period: Number(e.target.value)}))} />
                <input placeholder="Subject" className="rounded-xl border px-3 py-2" value={form.subject} onChange={e=>setForm(f=>({...f, subject: e.target.value}))} />
                <input placeholder="Room" className="rounded-xl border px-3 py-2" value={form.room} onChange={e=>setForm(f=>({...f, room: e.target.value}))} />
                <button className="rounded-xl bg-blue-600 text-white px-4 py-2" onClick={addRow}>Add</button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="font-medium">Schedule</div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {data?.timetable?.map((t) => (
                  <div key={t.id} className="rounded-xl border p-3 flex items-center justify-between">
                    <div>
                      <div className="font-medium">Day {t.day_of_week} · Period {t.period}</div>
                      <div className="text-sm opacity-80">{t.subject}{t.room? ` · Room ${t.room}`:''}</div>
                    </div>
                    <button className="text-red-600" onClick={()=>remove(t.id)}>Delete</button>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </main>
  );
}
