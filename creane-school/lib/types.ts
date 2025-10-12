export type Role = 'admin' | 'teacher' | 'student';

export interface UserProfile {
  id: string;
  name: string;
  role: Role;
  class: string | null;
  section: string | null;
  roll: number | null;
  legacy_id: string | null;
}

export interface AttendanceRecord {
  id: string;
  student_id: string;
  date: string; // ISO date
  status: 'present' | 'absent';
  marked_by: string | null;
  created_at: string;
}

export interface HomeworkItem {
  id: string;
  teacher_id: string;
  class: string;
  section: string;
  subject: string;
  content: string | null;
  file_url: string | null;
  created_at: string;
}

export interface Notice {
  id: string;
  posted_by: string;
  audience: string; // 'all' or specific class/section
  content: string | null;
  file_url: string | null;
  created_at: string;
}

export interface SchoolClass {
  id: string;
  class_name: string;
  section: string;
  assigned_teacher_id: string | null;
  subjects: string[];
}

export interface TimetableRow {
  id: string;
  class: string;
  section: string;
  day_of_week: number;
  period: number;
  subject: string;
  teacher_id: string | null;
  room: string | null;
}
