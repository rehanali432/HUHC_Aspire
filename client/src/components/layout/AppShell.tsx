import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { SafeUser } from '@/types';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { MobileNav } from './MobileNav';
import { X, Sparkles } from 'lucide-react';

interface AppShellProps {
  user?: SafeUser | null;
  children: React.ReactNode;
}

export const AppShell: React.FC<AppShellProps> = ({ user, children }) => {
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  const isClubHead = user?.role === 'CLUB_HEAD';

  return (
    <div className="min-h-screen bg-[#FBFBFA] text-slate-900 flex flex-col font-sans">
      <Sidebar user={user} />

      {mobileDrawerOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/30 backdrop-blur-sm"
            onClick={() => setMobileDrawerOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 bg-white shadow-modal z-50 flex flex-col p-4 text-slate-900 border-r border-stone-200">
            <div className="flex items-center justify-between pb-3 border-b border-stone-100">
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded bg-navy-900 text-white font-bold text-xs flex items-center justify-center">
                  H
                </div>
                <span className="font-semibold text-sm">HUHC Aspire</span>
              </div>
              <button
                onClick={() => setMobileDrawerOpen(false)}
                className="p-1 rounded-md text-stone-400 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="mt-3 flex-1 overflow-y-auto space-y-1 text-xs">
              <Link
                to={isClubHead ? '/head' : '/volunteer'}
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Dashboard
              </Link>
              <Link
                to="/sessions/what-to-teach"
                onClick={() => setMobileDrawerOpen(false)}
                className="flex items-center justify-between p-2 rounded-lg font-medium text-amber-900 bg-amber-50 border border-amber-200/60"
              >
                <span>What Should I Teach Today?</span>
                <Sparkles className="w-3.5 h-3.5 text-amber-600" />
              </Link>
              <Link
                to="/students"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Student Directory (Nursery–Class 10)
              </Link>
              <Link
                to="/sessions"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Teaching Sessions & Attendance
              </Link>
              <Link
                to="/homework"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Homework Checking
              </Link>
              <Link
                to="/curriculum"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Curriculum (CBSE / UP Board)
              </Link>
              <Link
                to="/behaviour"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Classroom Behaviour
              </Link>
              <Link
                to="/rewards"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Rewards & Badges
              </Link>
              <Link
                to="/tools"
                onClick={() => setMobileDrawerOpen(false)}
                className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
              >
                Daily GK & Announcements
              </Link>
              {isClubHead && (
                <div className="pt-2 border-t border-stone-100 mt-2 space-y-1">
                  <span className="text-[10px] font-semibold uppercase text-stone-400 px-2 block">
                    Admin Tools
                  </span>
                  <Link
                    to="/volunteers"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
                  >
                    Volunteers & Hours
                  </Link>
                  <Link
                    to="/groups"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
                  >
                    Groups & Schedules
                  </Link>
                  <Link
                    to="/matching"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
                  >
                    Tutor Matching Approvals
                  </Link>
                  <Link
                    to="/analytics"
                    onClick={() => setMobileDrawerOpen(false)}
                    className="block p-2 rounded-lg font-medium text-slate-700 hover:bg-stone-100"
                  >
                    Organization Analytics
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      <div className="lg:pl-60 flex flex-col flex-1 min-w-0">
        <Navbar
          user={user}
          onToggleMobileMenu={() => setMobileDrawerOpen(!mobileDrawerOpen)}
        />
        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 pb-20 lg:pb-8">
          {children}
        </main>
      </div>

      <MobileNav user={user} />
    </div>
  );
};
