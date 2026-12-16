import type { AppNotification, ModuleData, ModuleItem, Role, User } from '../types';

const LEADER = (r: Role) => r === 'admin' || r === 'hm' || r === 'vp';
const item = (id: string, title: string, subtitle?: string, right?: string, badge?: ModuleItem['badge']): ModuleItem =>
  ({ id, title, subtitle, right, badge });

/** Demo content for each module, shaped by role the way the real server should scope it. */
export function mockModuleData(id: string, user: User): ModuleData {
  const r = user.role;
  switch (id) {
    case 'attendance':
      if (LEADER(r)) return {
        stats: [{ label: 'Present today', value: '94.2%', tone: 'warn', hint: 'Target 95%' }, { label: 'Absent', value: '72' }, { label: 'Late', value: '31' }, { label: 'Chronic absent', value: '41', tone: 'bad' }],
        sections: [{ title: 'By grade (today)', items: [
          item('g6', 'Grade 6', '312 students', '96.1%'), item('g7', 'Grade 7', '305 students', '94.8%'),
          item('g8', 'Grade 8', '318 students', '93.4%'), item('g9', 'Grade 9', '313 students', '92.7%', { text: 'below target', tone: 'warn' }),
        ] }],
      };
      if (r === 'teacher') return {
        stats: [{ label: 'Present', value: '55/58', tone: 'good' }, { label: 'Absent', value: '3' }],
        sections: [{ title: 'Today', items: [item('c1', 'Grade 8 - B · Mathematics', '08:30', '26/28'), item('c2', 'Grade 7 - A · Mathematics', '10:15', '29/30')] },
          { title: 'Absent today', items: [item('a1', 'Chloe Martin', 'Grade 7 - A', undefined, { text: 'absent', tone: 'bad' }), item('a2', 'Lena Park', 'Grade 8 - B', undefined, { text: 'late', tone: 'warn' })] }],
      };
      if (r === 'parent') return {
        sections: [{ title: 'This term', items: [item('k1', 'Sam Carter', 'Grade 8 - B · 2 absences, 1 late', '96%'), item('k2', 'Mia Carter', 'Grade 5 - A · 1 absence', '98%')] }],
      };
      return {
        stats: [{ label: 'This term', value: '96%', tone: 'good' }, { label: 'Absences', value: '2' }, { label: 'Late', value: '1' }],
        sections: [{ title: 'Recent', items: [item('d1', 'Dec 15', 'Present', undefined, { text: 'present', tone: 'good' }), item('d2', 'Dec 12', 'Late arrival 08:42', undefined, { text: 'late', tone: 'warn' }), item('d3', 'Dec 3', 'Sick', undefined, { text: 'absent', tone: 'bad' })] }],
      };

    case 'grades':
      if (LEADER(r)) return {
        stats: [{ label: 'School average', value: 'B', hint: '83.4%' }, { label: 'Pass rate', value: '92%', tone: 'good' }],
        sections: [{ title: 'Average by subject', items: [item('m', 'Mathematics', 'Term 1', '81%'), item('s', 'Science', 'Term 1', '84%'), item('e', 'English', 'Term 1', '86%'), item('h', 'History', 'Term 1', '83%')] }],
      };
      if (r === 'teacher') return {
        stats: [{ label: 'To grade', value: '18', tone: 'warn' }, { label: 'Class average', value: '82%' }],
        sections: [{ title: 'Gradebook', items: [item('t1', 'Grade 8 - B · Mathematics', 'Unit 4 test · 28 graded', '84%'), item('t2', 'Grade 7 - A · Mathematics', 'Unit 4 test · 12/30 graded', '79%', { text: 'in progress', tone: 'warn' })] }],
      };
      return {
        sections: (r === 'parent' ? ['Sam Carter', 'Mia Carter'] : [user.name]).map((n, i) => ({
          title: r === 'parent' ? n : 'Term 1',
          items: [item(`m${i}`, 'Mathematics', 'Term 1', i ? 'A' : 'A-'), item(`s${i}`, 'Science', 'Term 1', 'B+'), item(`e${i}`, 'English', 'Term 1', i ? 'A-' : 'B'), item(`h${i}`, 'History', 'Term 1', 'A')],
        })),
      };

    case 'report-cards':
      if (LEADER(r)) return { stats: [{ label: 'Published', value: '1,206' }, { label: 'Pending', value: '42', tone: 'warn' }], sections: [{ title: 'Term 1', items: [item('p', 'Report cards published', 'Dec 12, 2026', '96.6%')] }] };
      return { sections: [{ title: 'Available', items: (r === 'parent' ? ['Sam Carter', 'Mia Carter'] : [user.name]).map((n, i) => item(`r${i}`, `${n}: Term 1`, 'Published Dec 12, 2026', undefined, { text: 'ready', tone: 'good' })) }],
        footnote: 'Open the full PDF report card in the APS Dashboard or Parent Portal.' };

    case 'homework':
      if (r === 'teacher') return { sections: [{ title: 'Assigned', items: [item('h1', 'Linear equations worksheet', 'Grade 8 - B · due Dec 17', '12/28 submitted'), item('h2', 'Fractions practice', 'Grade 7 - A · due Dec 18', '5/30 submitted')] }] };
      return { sections: [{ title: 'Due soon', items: [
        item('h1', 'Linear equations worksheet', `Mathematics · due Dec 17${r === 'parent' ? ' · Sam' : ''}`, undefined, { text: 'pending', tone: 'warn' }),
        item('h2', 'Lab report: density', `Science · due Dec 18${r === 'parent' ? ' · Sam' : ''}`, undefined, { text: 'pending', tone: 'warn' }),
        item('h3', 'Book review draft', `English · was due Dec 15${r === 'parent' ? ' · Sam' : ''}`, undefined, { text: 'late', tone: 'bad' }),
      ] }] };

    case 'timetable': {
      const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
      const subj = r === 'teacher' ? ['Math · 8-B', 'Math · 7-A', 'Free', 'Math · 8-B'] : ['Mathematics', 'Science', 'English', 'History'];
      return { sections: days.map((d, i) => ({ title: d, items: subj.map((s, j) => item(`${d}${j}`, s, `Room ${200 + ((i + j) % 6)}`, ['08:30', '10:15', '11:30', '13:00'][j])) })) };
    }

    case 'exams':
      return { sections: [
        { title: 'Upcoming', items: [item('e1', 'Mid-year Mathematics', 'Jan 12, 2027 · Hall A', '90 min'), item('e2', 'Mid-year Science', 'Jan 13, 2027 · Hall A', '90 min'), item('e3', 'Mid-year English', 'Jan 14, 2027 · Hall B', '120 min')] },
        { title: LEADER(r) || r === 'teacher' ? 'Recent results (average)' : 'Recent results', items: [item('r1', 'Unit 4 test · Mathematics', 'Dec 5', LEADER(r) || r === 'teacher' ? '81%' : '88%'), item('r2', 'Quiz 3 · Science', 'Nov 28', LEADER(r) || r === 'teacher' ? '79%' : '84%')] },
      ] };

    case 'calendar':
      return { sections: [{ title: 'Upcoming', items: [
        item('c1', 'Winter break begins', 'Fri, Dec 19', undefined, { text: 'holiday', tone: 'good' }),
        item('c2', 'School reopens', 'Mon, Jan 5', undefined, { text: 'school', tone: 'neutral' }),
        item('c3', 'Parent-teacher conferences', 'Thu, Jan 8 · 3–7 pm', undefined, { text: 'event', tone: 'neutral' }),
        item('c4', 'Mid-year exams', 'Jan 12–16', undefined, { text: 'exams', tone: 'warn' }),
        ...(LEADER(r) || r === 'teacher' ? [item('c5', 'Staff development day', 'Fri, Jan 23 · no students', undefined, { text: 'staff', tone: 'neutral' })] : []),
      ] }] };

    case 'announcements':
      return { sections: [{ title: 'Latest', items: [
        item('a1', 'Winter break schedule', 'Dec 15 · Head Master · School closes Dec 19 and reopens Jan 5.'),
        item('a2', 'Parent-teacher conferences', 'Dec 12 · Vice Principal · Sign-ups open for January.'),
        item('a3', 'Science fair winners', 'Dec 10 · Science Dept. · Congratulations to all participants!'),
      ] }] };

    case 'messages':
      return { sections: [{ title: 'Inbox', items: (r === 'parent' ? [
        item('m1', 'Maria Lopez (Math)', "Sam's worksheet is due tomorrow.", 'Dec 16', { text: 'new', tone: 'warn' }),
        item('m2', 'School Office', 'Conference sign-up link inside.', 'Dec 12'),
      ] : r === 'student' ? [
        item('m1', 'Maria Lopez', 'Remember to show your working on Q4.', 'Dec 16', { text: 'new', tone: 'warn' }),
        item('m2', 'Library', 'Your book is due Friday.', 'Dec 15'),
      ] : [
        item('m1', 'Priya Nair (VP)', 'Staff meeting moved to 3:30 pm.', 'Dec 16', { text: 'new', tone: 'warn' }),
        item('m2', 'Jordan Carter (parent)', 'Question about the homework load.', 'Dec 15'),
        item('m3', 'IT Support', 'Gradebook maintenance Saturday.', 'Dec 14'),
      ]) }], footnote: 'Replying to messages will come in a later version.' };

    case 'documents':
      return { sections: [{ title: 'Files', items: [
        item('d1', 'Student handbook 2026–27', 'PDF · 2.4 MB'), item('d2', 'Field trip consent form', 'PDF · 180 KB'),
        item('d3', 'Winter break circular', 'PDF · 95 KB'),
        ...(r === 'student' || r === 'parent' ? [] : [item('d4', 'Staff code of conduct', 'PDF · 640 KB')]),
      ] }] };

    case 'fees':
      if (LEADER(r)) return { stats: [{ label: 'Collected', value: '87%', tone: 'good' }, { label: 'Outstanding', value: '$48,250', tone: 'warn' }, { label: 'Families overdue', value: '63', tone: 'bad' }],
        sections: [{ title: 'By term', items: [item('t1', 'Term 1', 'Due Sep 15', '97%'), item('t2', 'Term 2', 'Due Jan 15', '74%', { text: 'open', tone: 'warn' })] }] };
      return { stats: [{ label: 'Balance due', value: '$350', tone: 'warn' }, { label: 'Next due', value: 'Jan 15' }],
        sections: [{ title: 'Invoices', items: [item('i1', 'Term 2 tuition', 'Due Jan 15, 2027', '$350', { text: 'due', tone: 'warn' }), item('i2', 'Term 1 tuition', 'Paid Sep 10, 2026', '$350', { text: 'paid', tone: 'good' }), item('i3', 'Field trip', 'Paid Oct 2, 2026', '$25', { text: 'paid', tone: 'good' })] }],
        footnote: r === 'parent' ? 'Pay online in the Parent Portal.' : 'Ask a parent or guardian to pay in the Parent Portal.' };

    case 'library':
      if (r === 'admin') return { stats: [{ label: 'Books on loan', value: '1,932' }, { label: 'Overdue', value: '88', tone: 'warn' }], sections: [{ title: 'Most borrowed', items: [item('b1', 'Wonder', 'R. J. Palacio', '42'), item('b2', 'Holes', 'Louis Sachar', '37')] }] };
      return { sections: [{ title: 'Borrowed', items: [item('b1', 'Holes', 'Due Dec 19', undefined, { text: 'due soon', tone: 'warn' }), item('b2', 'A Wrinkle in Time', 'Due Jan 9', undefined, { text: 'on loan', tone: 'neutral' })] }] };

    case 'transport':
      if (LEADER(r)) return { stats: [{ label: 'Routes', value: '14' }, { label: 'Riders', value: '682' }, { label: 'Late buses today', value: '1', tone: 'warn' }],
        sections: [{ title: 'Routes', items: [item('r1', 'Route 3 · North', 'Driver: K. Wallace', 'on time', { text: 'ok', tone: 'good' }), item('r2', 'Route 7 · East', 'Driver: P. Singh', '+10 min', { text: 'late', tone: 'warn' })] }] };
      return { sections: [{ title: r === 'parent' ? 'Sam & Mia · Route 3' : 'Your bus · Route 3', items: [item('p', 'Morning pickup', 'Oak St & 5th Ave', '07:25'), item('d', 'Afternoon drop-off', 'Oak St & 5th Ave', '15:40'), item('s', 'Status today', 'Driver: K. Wallace', undefined, { text: 'on time', tone: 'good' })] }] };

    case 'cafeteria':
      return { sections: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'].map((d, i) => ({ title: d, items: [item(`${d}l`, ['Pasta bake', 'Chicken wrap', 'Veggie curry', 'Fish tacos', 'Pizza day'][i], 'Lunch · vegetarian option available')] })) };

    case 'discipline':
      if (LEADER(r)) return { stats: [{ label: 'Incidents (month)', value: '27' }, { label: 'Open', value: '3', tone: 'bad' }, { label: 'Merits', value: '412', tone: 'good' }],
        sections: [{ title: 'Open incidents', items: [item('i1', 'Grade 9 - C', 'Dec 15 · Reported by T. Becker', undefined, { text: 'open', tone: 'bad' }), item('i2', 'Grade 7 - A', 'Dec 14 · Reported by M. Lopez', undefined, { text: 'open', tone: 'bad' })] }] };
      if (r === 'teacher') return { sections: [{ title: 'Your classes', items: [item('m1', 'Lena Park', 'Merit · Helping classmates', 'Dec 15', { text: 'merit', tone: 'good' }), item('i1', 'Grade 7 - A', 'Incident reported Dec 14', undefined, { text: 'open', tone: 'bad' })] }] };
      return { sections: [{ title: 'Sam Carter', items: [item('m1', 'Merit', 'Excellent science fair project · Dec 10', '+5', { text: 'merit', tone: 'good' })] }, { title: 'Mia Carter', items: [item('m2', 'Merit', 'Class helper · Dec 8', '+2', { text: 'merit', tone: 'good' })] }] };

    case 'leave':
      if (LEADER(r)) return { stats: [{ label: 'On leave today', value: '2' }, { label: 'Pending approval', value: '4', tone: 'warn' }],
        sections: [{ title: 'Pending', items: [item('l1', 'James Chen', 'Dec 22–23 · Personal', undefined, { text: 'pending', tone: 'warn' }), item('l2', 'Tom Becker', 'Jan 6 · Medical appointment', undefined, { text: 'pending', tone: 'warn' })] }] };
      if (r === 'teacher') return { stats: [{ label: 'Days left', value: '9' }, { label: 'Used', value: '3' }],
        sections: [{ title: 'Your requests', items: [item('l1', 'Dec 22–23', 'Personal', undefined, { text: 'approved', tone: 'good' }), item('l2', 'Nov 4', 'Sick', undefined, { text: 'taken', tone: 'neutral' })] }] };
      return { sections: [{ title: 'Absence notes', items: [item('n1', 'Sam Carter · Dec 3', 'Sick', undefined, { text: 'accepted', tone: 'good' }), item('n2', 'Mia Carter · Nov 20', 'Family event', undefined, { text: 'accepted', tone: 'good' })] }],
        footnote: 'Submit a new absence note in the Parent Portal.' };

    case 'admissions':
      return { stats: [{ label: 'Applications', value: '214' }, { label: 'Accepted', value: '128', tone: 'good' }, { label: 'Waitlist', value: '37', tone: 'warn' }],
        sections: [{ title: 'By grade (2027–28)', items: [item('a6', 'Grade 6', '96 applications', '60 seats'), item('a7', 'Grade 7', '48 applications', '20 seats'), item('a8', 'Grade 8', '40 applications', '15 seats'), item('a9', 'Grade 9', '30 applications', '12 seats')] }] };

    case 'audit-log':
      return { sections: [{ title: 'Recent activity', items: [
        item('x1', 'Priya Nair signed in', 'iOS app · Dec 16, 09:02'), item('x2', 'Grades published · Grade 8 - B', 'Maria Lopez · Dec 15, 16:40'),
        item('x3', 'Failed sign-in (3 attempts)', 'student account · Dec 15, 07:55', undefined, { text: 'warning', tone: 'warn' }),
        item('x4', 'Role changed: teacher → vp', 'Alex Morgan · Dec 1, 10:12'),
      ] }] };

    default:
      return { sections: [] };
  }
}

export function mockNotifications(role: Role): AppNotification[] {
  const common: AppNotification[] = [
    { id: 'n1', title: 'Winter break schedule', body: 'School closes Dec 19 and reopens Jan 5.', date: 'Dec 15', module: 'announcements', unread: true },
    { id: 'n2', title: 'Mid-year exam timetable posted', body: 'Exams run Jan 12–16.', date: 'Dec 14', module: 'exams' },
  ];
  const byRole: Record<Role, AppNotification[]> = {
    admin: [{ id: 'r1', title: '3 failed sign-ins', body: 'A student account had 3 failed attempts.', date: 'Dec 15', module: 'audit-log', unread: true }],
    hm: [{ id: 'r1', title: '4 leave requests pending', body: 'Staff leave needs approval.', date: 'Dec 16', module: 'leave', unread: true }],
    vp: [{ id: 'r1', title: 'Attendance below target', body: 'Grade 9 is at 92.7% today.', date: 'Dec 16', module: 'attendance', unread: true }],
    teacher: [{ id: 'r1', title: '18 submissions to grade', body: 'Unit 4 test, Grade 7 - A.', date: 'Dec 16', module: 'grades', unread: true }],
    student: [{ id: 'r1', title: 'Homework due tomorrow', body: 'Linear equations worksheet.', date: 'Dec 16', module: 'homework', unread: true }],
    parent: [
      { id: 'r1', title: 'Sam was late today', body: 'Arrived at 08:42.', date: 'Dec 16', module: 'attendance', unread: true },
      { id: 'r2', title: 'Term 2 fees due Jan 15', body: 'Balance $350.', date: 'Dec 14', module: 'fees' },
    ],
  };
  return [...byRole[role], ...common];
}
