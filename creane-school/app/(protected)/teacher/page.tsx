import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { CalendarCheck2, NotebookPen, Megaphone } from 'lucide-react';

export default async function TeacherHome() {
  await requireRole('teacher');
  const tiles = [
    { href: '/teacher/attendance', title: 'Mark Attendance', icon: CalendarCheck2, desc: 'Daily present/absent' },
    { href: '/teacher/homework', title: 'Homework', icon: NotebookPen, desc: 'Post homework/materials' },
    { href: '/teacher/notices', title: 'Notices', icon: Megaphone, desc: 'Class updates & notices' },
  ];
  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Teacher Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {tiles.map(({ href, title, icon: Icon, desc }) => (
          <Link key={href} href={href} className="block">
            <Card className="h-full transition hover:shadow-2xl active:scale-[.99]">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <Icon className="h-6 w-6 text-blue-600" />
                  <div className="font-medium">{title}</div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm opacity-80">{desc}</p>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </main>
  );
}
