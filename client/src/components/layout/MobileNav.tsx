import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  GraduationCap,
  Sparkles,
  ClipboardList,
  Megaphone,
} from 'lucide-react';
import { SafeUser } from '@/types';

interface MobileNavProps {
  user?: SafeUser | null;
}

export const MobileNav: React.FC<MobileNavProps> = ({ user }) => {
  const { pathname } = useLocation();
  const isClubHead = user?.role === 'CLUB_HEAD';
  const homeHref = isClubHead ? '/head' : '/volunteer';

  const navItems = [
    { label: 'Home', href: homeHref, icon: LayoutDashboard },
    { label: 'Students', href: '/students', icon: GraduationCap },
    { label: 'Teach', href: '/sessions/what-to-teach', icon: Sparkles, highlight: true },
    { label: 'Sessions', href: '/sessions', icon: ClipboardList },
    { label: 'Tools', href: '/tools', icon: Megaphone },
  ];

  return (
    <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-white/95 backdrop-blur-md border-t border-stone-200/80 px-2 py-1.5 flex items-center justify-around shadow-modal select-none">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive =
          pathname === item.href || (item.href !== homeHref && pathname.startsWith(item.href));

        return (
          <Link
            key={item.href}
            to={item.href}
            className={`flex flex-col items-center justify-center py-1 px-3 rounded-lg text-[10px] font-medium transition-all ${
              item.highlight
                ? isActive
                  ? 'text-amber-800 bg-amber-100 font-semibold'
                  : 'text-amber-800 font-semibold'
                : isActive
                  ? 'text-slate-900 font-semibold'
                  : 'text-stone-500 hover:text-slate-800'
            }`}
          >
            <div
              className={`p-1 rounded-md ${
                item.highlight
                  ? 'bg-amber-100/80 text-amber-800'
                  : isActive
                    ? 'text-slate-900'
                    : 'text-stone-400'
              }`}
            >
              <Icon className="w-4 h-4" />
            </div>
            <span className="leading-tight mt-0.5">{item.label}</span>
          </Link>
        );
      })}
    </nav>
  );
};
