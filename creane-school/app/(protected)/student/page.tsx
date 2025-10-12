import { requireRole } from '@/lib/auth';
import { Card, CardContent, CardHeader } from '@/components/ui/Card';
import Link from 'next/link';

export default async function StudentHome() {
  await requireRole('student');
  const tiles = [
    { href: '/student/attendance', title: "Today's Attendance", desc: 'View today status' },
    { href: '/student/homework', title: 'Homework', desc: 'View and download' },
    { href: '/student/notices', title: 'Notices', desc: 'School & class notices' },
  ];
  return (
    <main className="p-6 max-w-6xl mx-auto space-y-6">
      <h1 className="text-2xl font-semibold">Student Dashboard</h1>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {tiles.map(({ href, title, desc }) => (
          <Link key={href} href={href} className="block">
            <Card className="h-full transition hover:shadow-2xl active:scale-[.99]">
              <CardHeader>
                <div className="font-medium">{title}</div>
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
