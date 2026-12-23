import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  GraduationCap,
  CalendarDays,
  Sparkles,
  BookOpen,
  FileCheck2,
  Award,
  BarChart3,
  ShieldAlert,
  UserCheck,
  ClipboardList,
  Megaphone,
} from 'lucide-react';
import { Badge } from '../ui/Badge';
import { SafeUser } from '@/types';

interface SidebarProps {
  user?: SafeUser | null;
}

interface NavSection {
  title?: string;
  items: {
    label: string;
    href: string;
    icon: React.ComponentType<{ className?: string }>;
    highlight?: boolean;
  }[];
}

export const Sidebar: React.FC<SidebarProps> = ({ user }) => {
  const { pathname } = useLocation();
  const isClubHead = user?.role === 'CLUB_HEAD';

  const sections: NavSection[] = isClubHead
    ? [
        {
          title: 'Operations',
          items: [
            { label: 'Admin Dashboard', href: '/head', icon: LayoutDashboard },
            { label: 'Teaching Sessions', href: '/sessions', icon: ClipboardList },
            { label: 'What to Teach?', href: '/sessions/what-to-teach', icon: Sparkles, highlight: true },
          ],
        },
        {
          title: 'Student Academics',
          items: [
            { label: 'Student Directory', href: '/students', icon: GraduationCap },
            { label: 'Homework Checker', href: '/homework', icon: FileCheck2 },
            { label: 'Tests & Gradebook', href: '/assessments', icon: BookOpen },
            { label: 'Curriculum & AI', href: '/curriculum', icon: Sparkles },
          ],
        },
        {
          title: 'Community & Culture',
          items: [
            { label: 'Rewards & Badges', href: '/rewards', icon: Award },
            { label: 'Behaviour & Safety', href: '/behaviour', icon: ShieldAlert },
            { label: 'Announcements & GK', href: '/tools', icon: Megaphone },
          ],
        },
        {
          title: 'Administration',
          items: [
            { label: 'Volunteers & Hours', href: '/volunteers', icon: UserCheck },
            { label: 'Groups & Schedules', href: '/groups', icon: CalendarDays },
            { label: 'Tutor Matching', href: '/matching', icon: Users },
            { label: 'Analytics & Reports', href: '/analytics', icon: BarChart3 },
          ],
        },
      ]
    : [
        {
          title: 'Daily Teaching',
          items: [
            { label: 'Volunteer Home', href: '/volunteer', icon: LayoutDashboard },
            { label: 'What Should I Teach?', href: '/sessions/what-to-teach', icon: Sparkles, highlight: true },
            { label: 'My Sessions & Logs', href: '/sessions', icon: ClipboardList },
          ],
        },
        {
          title: 'Student Learning',
          items: [
            { label: 'Assigned Students', href: '/students', icon: GraduationCap },
            { label: 'Homework Checking', href: '/homework', icon: FileCheck2 },
            { label: 'Classroom Behaviour', href: '/behaviour', icon: ShieldAlert },
          ],
        },
        {
          title: 'Resources & Community',
          items: [
            { label: 'Badges & Rewards', href: '/rewards', icon: Award },
            { label: 'Daily GK & Tools', href: '/tools', icon: Megaphone },
          ],
        },
      ];

  return (
    <aside className="hidden lg:flex flex-col w-60 bg-stone-50/90 border-r border-stone-200/80 text-slate-800 min-h-screen fixed left-0 top-0 bottom-0 z-30 select-none">
      <div className="p-4 border-b border-stone-200/70 flex items-center justify-between">
        <Link to={isClubHead ? '/head' : '/volunteer'} className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-navy-900 text-white font-bold flex items-center justify-center text-sm shadow-subtle">
            H
          </div>
          <div>
            <span className="font-semibold text-slate-900 text-sm tracking-tight leading-none block">
              HUHC Aspire
            </span>
            <span className="text-[10px] text-stone-500 font-medium">Teaching Continuity</span>
          </div>
        </Link>
        <Badge
          variant={isClubHead ? 'purple' : 'success'}
          size="sm"
          className="text-[10px] uppercase font-semibold tracking-wider"
        >
          {isClubHead ? 'Head' : 'Volunteer'}
        </Badge>
      </div>

      <nav className="flex-1 px-2.5 py-3 space-y-4 overflow-y-auto">
        {sections.map((section, idx) => (
          <div key={idx} className="space-y-0.5">
            {section.title && (
              <p className="px-2.5 pt-1 pb-1 text-[10px] font-semibold uppercase tracking-wider text-stone-400">
                {section.title}
              </p>
            )}
            {section.items.map((link) => {
              const Icon = link.icon;
              const isActive =
                pathname === link.href ||
                (link.href !== '/head' && link.href !== '/volunteer' && pathname.startsWith(link.href));

              return (
                <Link
                  key={link.href}
                  to={link.href}
                  className={`flex items-center justify-between px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                    isActive
                      ? 'bg-stone-200/80 text-slate-900 font-semibold shadow-subtle'
                      : link.highlight
                        ? 'text-amber-900 bg-amber-50/80 border border-amber-200/70 hover:bg-amber-100/70'
                        : 'text-stone-600 hover:text-slate-900 hover:bg-stone-100/80'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      className={`w-4 h-4 shrink-0 ${
                        isActive
                          ? 'text-slate-900'
                          : link.highlight
                            ? 'text-amber-700'
                            : 'text-stone-400'
                      }`}
                    />
                    <span className="truncate">{link.label}</span>
                  </div>
                  {link.highlight && !isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0"></span>
                  )}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="p-3 border-t border-stone-200/70 bg-stone-100/50 flex items-center gap-2.5">
        <div className="w-7 h-7 rounded-full bg-navy-900 text-white flex items-center justify-center text-xs font-semibold shrink-0">
          {user?.fullName ? user.fullName.charAt(0) : 'H'}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-slate-900 truncate leading-tight">
            {user?.fullName || 'HUHC Member'}
          </p>
          <p className="text-[10px] text-stone-500 truncate">{user?.email || 'Active'}</p>
        </div>
      </div>
    </aside>
  );
};
