import Link from 'next/link';
import { requireRole } from '@/lib/auth';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import { Users, CalendarCheck2, Megaphone, NotebookPen } from 'lucide-react';

export default async function AdminHome() {
  await requireRole('admin');
  const tiles = [
    { href: '/admin/users', title: 'Users', icon: Users, desc: 'Create/edit/delete students & teachers' },
    { href: '/admin/attendance', title: 'Attendance', icon: CalendarCheck2, desc: 'View attendance by date range' },
    { href: '/admin/notices', title: 'Notices', icon: Megaphone, desc: 'Post school-wide notices' },
    { href: '/admin/classes', title: 'Classes', icon: NotebookPen, desc: 'Manage classes' },
    { href: '/admin/timetable', title: 'Timetable', icon: NotebookPen, desc: 'Manage timetable' },
  ];

  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Admin Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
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
