import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { LogOut, Bell, Sparkles, Menu, ChevronRight } from 'lucide-react';
import { SafeUser } from '@/types';
import { Button } from '../ui/Button';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

interface NavbarProps {
  user?: SafeUser | null;
  onToggleMobileMenu?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ user, onToggleMobileMenu }) => {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const { logout } = useAuth();
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchNotifications();

    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  async function fetchNotifications() {
    try {
      const res = await apiFetch('/api/notifications');
      if (res.ok) {
        const data = await res.json();
        setNotifications(data.notifications || []);
        setUnreadCount(data.unreadCount || 0);
      }
    } catch (err) {
      console.error('Error fetching notifications:', err);
    }
  }

  async function handleMarkAsRead(id: string, linkUrl?: string | null) {
    try {
      await apiFetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MARK_READ', notificationId: id }),
      });
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, isRead: true } : n)));
      setUnreadCount((c) => Math.max(0, c - 1));
      if (linkUrl) {
        setIsDropdownOpen(false);
        navigate(linkUrl);
      }
    } catch (err) {
      console.error('Error marking read:', err);
    }
  }

  async function handleMarkAllAsRead() {
    try {
      await apiFetch('/api/notifications', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'MARK_ALL_READ' }),
      });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error('Error marking all read:', err);
    }
  }

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getSectionTitle = () => {
    if (pathname.startsWith('/students')) return 'Student Directory';
    if (pathname.startsWith('/sessions/what-to-teach')) return 'What Should I Teach Today?';
    if (pathname.startsWith('/sessions')) return 'Teaching Sessions';
    if (pathname.startsWith('/homework')) return 'Homework Management';
    if (pathname.startsWith('/assessments')) return 'Assessments & Gradebook';
    if (pathname.startsWith('/curriculum')) return 'Curriculum & AI Planner';
    if (pathname.startsWith('/behaviour')) return 'Classroom Behaviour';
    if (pathname.startsWith('/rewards')) return 'Rewards & Motivation';
    if (pathname.startsWith('/volunteers')) return 'Volunteer Operations';
    if (pathname.startsWith('/groups')) return 'Groups & Schedules';
    if (pathname.startsWith('/matching')) return 'Tutor-Student Matching';
    if (pathname.startsWith('/analytics')) return 'Organization Analytics';
    if (pathname.startsWith('/tools')) return 'Announcements & GK';
    if (pathname.startsWith('/head')) return 'Club Head Dashboard';
    if (pathname.startsWith('/volunteer')) return 'Volunteer Dashboard';
    return 'HUHC Aspire';
  };

  return (
    <header className="sticky top-0 z-20 bg-white/90 backdrop-blur-md border-b border-stone-200/80 h-14 px-4 sm:px-6 flex items-center justify-between">
      <div className="flex items-center gap-3 lg:hidden">
        <button
          onClick={onToggleMobileMenu}
          className="p-1.5 -ml-1 rounded-lg text-stone-600 hover:text-slate-900 hover:bg-stone-100"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>
        <Link to="/" className="flex items-center gap-2">
          <div className="w-6 h-6 rounded bg-navy-900 flex items-center justify-center text-white font-bold text-xs">
            H
          </div>
          <span className="font-semibold text-slate-900 text-xs">HUHC Aspire</span>
        </Link>
      </div>

      <div className="hidden lg:flex items-center gap-2 text-xs">
        <span className="text-stone-400 font-medium">HUHC Aspire</span>
        <ChevronRight className="w-3.5 h-3.5 text-stone-300" />
        <span className="text-slate-800 font-semibold">{getSectionTitle()}</span>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5">
        <Link to="/sessions/what-to-teach">
          <Button
            variant="outline"
            size="xs"
            className="border-amber-200/80 text-amber-900 bg-amber-50/70 hover:bg-amber-100/70 font-medium"
            icon={<Sparkles className="w-3.5 h-3.5 text-amber-600" />}
          >
            <span className="hidden sm:inline">What to Teach?</span>
            <span className="sm:hidden">Teach</span>
          </Button>
        </Link>

        <div className="relative" ref={dropdownRef}>
          <button
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
            className="relative p-1.5 rounded-lg text-stone-500 hover:text-slate-800 hover:bg-stone-100 transition-colors"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 min-w-[14px] h-3.5 px-0.5 rounded-full bg-amber-600 text-white text-[9px] font-bold flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-stone-200 rounded-xl shadow-modal z-50 overflow-hidden">
              <div className="p-3 bg-stone-50/80 border-b border-stone-100 flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-900 text-xs">Notifications</span>
                  {unreadCount > 0 && (
                    <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-amber-100 text-amber-900">
                      {unreadCount} new
                    </span>
                  )}
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={handleMarkAllAsRead}
                    className="text-[11px] font-medium text-stone-600 hover:text-slate-900"
                  >
                    Mark all read
                  </button>
                )}
              </div>

              <div className="max-h-72 overflow-y-auto divide-y divide-stone-100">
                {notifications.length === 0 ? (
                  <div className="p-6 text-center text-xs text-stone-400">
                    Your notifications are clear.
                  </div>
                ) : (
                  notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => handleMarkAsRead(n.id, n.linkUrl)}
                      className={`p-3 text-xs transition-colors cursor-pointer hover:bg-stone-50/80 ${
                        !n.isRead ? 'bg-amber-50/30' : ''
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <span className={`font-semibold ${!n.isRead ? 'text-slate-900' : 'text-stone-700'}`}>
                          {n.title}
                        </span>
                        {!n.isRead && (
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-500 shrink-0 mt-1"></span>
                        )}
                      </div>
                      <p className="text-stone-600 mt-0.5 leading-snug">{n.message}</p>
                      <span className="text-[10px] text-stone-400 mt-1 block">
                        {new Date(n.createdAt).toLocaleDateString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  ))
                )}
              </div>

              <div className="p-2 bg-stone-50 text-center border-t border-stone-100">
                <Link
                  to="/tools"
                  onClick={() => setIsDropdownOpen(false)}
                  className="text-xs font-medium text-stone-600 hover:text-slate-900"
                >
                  View Announcements & Daily GK →
                </Link>
              </div>
            </div>
          )}
        </div>

        <div className="hidden sm:flex items-center pl-2 border-l border-stone-200/80 gap-2">
          <div className="text-right">
            <span className="block text-xs font-medium text-slate-800 leading-tight">
              {user?.fullName || 'HUHC Member'}
            </span>
            <span className="text-[10px] font-medium text-stone-400 uppercase tracking-wider">
              {user?.role === 'CLUB_HEAD' ? 'Club Head' : 'Volunteer'}
            </span>
          </div>
        </div>

        <button
          onClick={handleLogout}
          className="p-1.5 rounded-lg text-stone-400 hover:text-rose-600 hover:bg-rose-50 transition-colors"
          title="Sign out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
};
