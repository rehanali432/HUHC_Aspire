import React, { useState, useEffect } from 'react';
import {
  Award,
  Trophy,
  CheckCircle2,
  Medal,
  Printer,
  PlusCircle,
  Sparkles,
  ShieldAlert,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input } from '@/components/ui/Input';
import { Modal } from '@/components/ui/Modal';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

const GRADE_OPTIONS = [
  { value: 'ALL', label: 'All Classes' },
  { value: 'NURSERY', label: 'Nursery' },
  { value: 'LKG', label: 'LKG' },
  { value: 'UKG', label: 'UKG' },
  { value: 'CLASS_1', label: 'Class 1' },
  { value: 'CLASS_2', label: 'Class 2' },
  { value: 'CLASS_3', label: 'Class 3' },
  { value: 'CLASS_4', label: 'Class 4' },
  { value: 'CLASS_5', label: 'Class 5' },
  { value: 'CLASS_6', label: 'Class 6' },
  { value: 'CLASS_7', label: 'Class 7' },
  { value: 'CLASS_8', label: 'Class 8' },
  { value: 'CLASS_9', label: 'Class 9' },
  { value: 'CLASS_10', label: 'Class 10' },
];

const BOARD_OPTIONS = [
  { value: 'ALL', label: 'All Boards' },
  { value: 'CBSE', label: 'CBSE' },
  { value: 'UP_BOARD', label: 'UP Board' },
];

const POINT_CATEGORIES = [
  { value: 'ATTENDANCE', label: 'Punctual Attendance', defaultPoints: 10 },
  { value: 'HOMEWORK', label: 'Homework Diligence', defaultPoints: 15 },
  { value: 'ACADEMIC_IMPROVEMENT', label: 'Overcoming Difficulty / Breakthrough', defaultPoints: 20 },
  { value: 'POSITIVE_BEHAVIOUR', label: 'Positive Focus & Curiosity', defaultPoints: 10 },
  { value: 'PEER_HELP', label: 'Peer Mentoring & Kindness', defaultPoints: 15 },
  { value: 'ADMINISTRATIVE_ADJUSTMENT', label: 'Administrative Point Adjustment (Head Only)', defaultPoints: 25 },
];

export default function RewardsPage() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'leaderboard' | 'badges' | 'points' | 'certificates'>('leaderboard');

  const [timeframe, setTimeframe] = useState<'WEEKLY' | 'MONTHLY' | 'ALL_TIME'>('WEEKLY');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [boardFilter, setBoardFilter] = useState('ALL');
  const [leaderboard, setLeaderboard] = useState<any[]>([]);

  const [badges, setBadges] = useState<any[]>([]);
  const [pointsHistory, setPointsHistory] = useState<any[]>([]);
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [students, setStudents] = useState<any[]>([]);

  const [isAwardPointsModalOpen, setIsAwardPointsModalOpen] = useState(false);
  const [isAwardBadgeModalOpen, setIsAwardBadgeModalOpen] = useState(false);

  const [pointFormData, setPointFormData] = useState({
    studentId: '',
    points: 15,
    category: 'POSITIVE_BEHAVIOUR',
    reason: '',
  });

  const [badgeFormData, setBadgeFormData] = useState({
    studentId: '',
    badgeId: '',
    notes: '',
  });

  const [certStudentId, setCertStudentId] = useState('');
  const [certType, setCertType] = useState('EFFORT_EXCELLENCE');
  const [generatedCertificate, setGeneratedCertificate] = useState<any>(null);
  const [certLoading, setCertLoading] = useState(false);

  const [actionMessage, setActionMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    apiFetch('/api/students?limit=100')
      .then((res) => res.json())
      .then((s) => {
        setStudents(s.students || []);
        if (s.students?.length > 0) {
          setCertStudentId(s.students[0].id);
        }
      })
      .catch((err) => console.error(err));
  }, []);

  useEffect(() => {
    if (activeTab === 'leaderboard') {
      fetchLeaderboard();
    } else if (activeTab === 'badges') {
      fetchBadges();
    } else if (activeTab === 'points') {
      fetchPoints();
    }
  }, [activeTab, timeframe, gradeFilter, boardFilter, categoryFilter]);

  async function fetchLeaderboard() {
    try {
      const url = `/api/rewards/leaderboard?timeframe=${timeframe}&gradeLevel=${gradeFilter}&board=${boardFilter}`;
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setLeaderboard(data.leaderboard || []);
      }
    } catch (err) {
      console.error('Error fetching leaderboard:', err);
    }
  }

  async function fetchBadges() {
    try {
      const res = await apiFetch('/api/rewards/badges');
      if (res.ok) {
        const data = await res.json();
        setBadges(data.badges || []);
      }
    } catch (err) {
      console.error('Error fetching badges:', err);
    }
  }

  async function fetchPoints() {
    try {
      const url = `/api/rewards/points?category=${categoryFilter}&limit=100`;
      const res = await apiFetch(url);
      if (res.ok) {
        const data = await res.json();
        setPointsHistory(data.points || []);
      }
    } catch (err) {
      console.error('Error fetching points:', err);
    }
  }

  async function handleAwardPoints(e: React.FormEvent) {
    e.preventDefault();
    setActionMessage(null);
    try {
      const res = await apiFetch('/api/rewards/points', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(pointFormData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to award points');
      }

      setActionMessage({
        type: 'success',
        text: `Awarded ${pointFormData.points} effort points to student successfully! ${
          data.newBadgesAwarded?.length ? `Unlocked ${data.newBadgesAwarded.length} new milestone badge(s)!` : ''
        }`,
      });
      setIsAwardPointsModalOpen(false);
      setPointFormData({
        studentId: '',
        points: 15,
        category: 'POSITIVE_BEHAVIOUR',
        reason: '',
      });
      fetchLeaderboard();
      fetchPoints();
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message });
    }
  }

  async function handleAwardBadge(e: React.FormEvent) {
    e.preventDefault();
    setActionMessage(null);
    try {
      const res = await apiFetch('/api/rewards/badges', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(badgeFormData),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to award badge');
      }

      setActionMessage({
        type: 'success',
        text: data.message || 'Achievement badge successfully conferred!',
      });
      setIsAwardBadgeModalOpen(false);
      setBadgeFormData({ studentId: '', badgeId: '', notes: '' });
      fetchBadges();
      fetchLeaderboard();
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message });
    }
  }

  async function handleGenerateCertificate(e?: React.FormEvent) {
    if (e) e.preventDefault();
    const targetId = certStudentId || students[0]?.id;
    if (!targetId) return;

    setCertLoading(true);
    setActionMessage(null);
    try {
      const res = await apiFetch(`/api/rewards/certificates?studentId=${targetId}&type=${certType}`);
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to generate certificate');
      setGeneratedCertificate(data.certificate);
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message });
    } finally {
      setCertLoading(false);
    }
  }

  const isClubHead = currentUser?.role === 'CLUB_HEAD';

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <Trophy className="w-3 h-3 text-amber-700" />
                <span>Pedagogical Recognition & Growth</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Student Motivation, Badges & Effort Honors
              </h1>
              <p className="text-sm text-stone-600 mt-1 max-w-2xl">
                Celebrating student persistence, punctual attendance, peer collaboration, and learning breakthroughs. Non-punitive, effort-driven encouragement.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsAwardPointsModalOpen(true)}
                icon={<PlusCircle className="w-4 h-4" />}
              >
                Award Effort Points
              </Button>
              <Button
                variant="outline"
                size="md"
                onClick={() => {
                  setActiveTab('certificates');
                  handleGenerateCertificate();
                }}
                icon={<Printer className="w-4 h-4" />}
              >
                Print Certificate
              </Button>
            </div>
          </div>
        </div>

        {actionMessage && (
          <div
            className={`p-3.5 rounded-lg flex items-center justify-between border text-xs ${
              actionMessage.type === 'success'
                ? 'bg-emerald-50 border-emerald-200/80 text-emerald-800'
                : 'bg-rose-50 border-rose-200/80 text-rose-800'
            }`}
          >
            <div className="flex items-center gap-2 font-medium">
              {actionMessage.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              ) : (
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
              )}
              <span>{actionMessage.text}</span>
            </div>
            <button
              onClick={() => setActionMessage(null)}
              className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 hover:text-stone-800 ml-4"
            >
              Dismiss
            </button>
          </div>
        )}

        <div className="flex border-b border-stone-200 gap-2 overflow-x-auto">
          <button
            onClick={() => setActiveTab('leaderboard')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'leaderboard'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Trophy className="w-4 h-4" />
            Effort Standings
          </button>
          <button
            onClick={() => setActiveTab('badges')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'badges'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Award className="w-4 h-4" />
            Achievement Badges ({badges.length})
          </button>
          <button
            onClick={() => setActiveTab('points')}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'points'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Sparkles className="w-4 h-4" />
            Points Ledger & Audit
          </button>
          <button
            onClick={() => {
              setActiveTab('certificates');
              if (!generatedCertificate) handleGenerateCertificate();
            }}
            className={`py-3 px-3.5 text-xs sm:text-sm font-medium flex items-center gap-2 border-b-2 transition-colors ${
              activeTab === 'certificates'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Printer className="w-4 h-4" />
            Printable Certificates
          </button>
        </div>

        {activeTab === 'leaderboard' && (
          <div className="space-y-6">
            <div className="bg-white p-3.5 rounded-lg border border-stone-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex items-center gap-1 bg-stone-100/80 p-1 rounded-md">
                {(['WEEKLY', 'MONTHLY', 'ALL_TIME'] as const).map((t) => (
                  <button
                    key={t}
                    onClick={() => setTimeframe(t)}
                    className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                      timeframe === t
                        ? 'bg-stone-900 text-white shadow-subtle'
                        : 'text-stone-600 hover:text-stone-900'
                    }`}
                  >
                    {t === 'WEEKLY' ? 'This Week' : t === 'MONTHLY' ? 'This Month' : 'All Time'}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-stone-500 font-medium">Grade:</span>
                  <select
                    value={gradeFilter}
                    onChange={(e) => setGradeFilter(e.target.value)}
                    className="text-xs bg-white border border-stone-300 rounded-md px-2.5 py-1.5 font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  >
                    {GRADE_OPTIONS.map((g) => (
                      <option key={g.value} value={g.value}>
                        {g.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex items-center gap-1.5">
                  <span className="text-xs text-stone-500 font-medium">Board:</span>
                  <select
                    value={boardFilter}
                    onChange={(e) => setBoardFilter(e.target.value)}
                    className="text-xs bg-white border border-stone-300 rounded-md px-2.5 py-1.5 font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  >
                    {BOARD_OPTIONS.map((b) => (
                      <option key={b.value} value={b.value}>
                        {b.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {leaderboard.length >= 2 && (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {leaderboard[1] && (
                  <div className="p-5 bg-white border border-stone-200/80 rounded-lg text-center order-2 md:order-1 flex flex-col justify-between shadow-sm">
                    <div>
                      <div className="w-8 h-8 rounded-full bg-stone-100 text-stone-700 font-semibold flex items-center justify-center mx-auto mb-2 text-sm border border-stone-300">
                        2
                      </div>
                      <span className="text-[11px] font-medium text-stone-600 block mb-1">
                        Silver Effort Star
                      </span>
                      <h3 className="font-semibold text-stone-900 text-base">{leaderboard[1].fullName}</h3>
                      <p className="text-xs text-stone-500 font-mono">
                        {leaderboard[1].gradeLevel.replace(/_/g, ' ')} • {leaderboard[1].schoolBoard}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-stone-100">
                      <div className="text-2xl font-bold text-stone-800">{leaderboard[1].totalPoints} pts</div>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {leaderboard[1].attendanceCount} sessions • {leaderboard[1].badgeCount} badges
                      </p>
                    </div>
                  </div>
                )}

                {leaderboard[0] && (
                  <div className="p-5 bg-amber-50/30 border border-amber-300/80 rounded-lg text-center order-1 md:order-2 flex flex-col justify-between shadow-sm relative">
                    <div className="absolute -top-2.5 left-1/2 -translate-x-1/2 bg-amber-700 text-white px-2.5 py-0.5 rounded-full text-[10px] font-semibold tracking-wider flex items-center gap-1 shadow-subtle">
                      <Trophy className="w-3 h-3" />
                      Rank 1 Honor
                    </div>
                    <div>
                      <div className="w-10 h-10 rounded-full bg-amber-100 text-amber-900 font-bold flex items-center justify-center mx-auto mb-2 text-base border border-amber-200 mt-1">
                        1
                      </div>
                      <span className="text-[11px] font-semibold text-amber-900 block mb-1">
                        Gold Effort Star
                      </span>
                      <h3 className="font-bold text-stone-900 text-lg">{leaderboard[0].fullName}</h3>
                      <p className="text-xs text-stone-600 font-mono">
                        {leaderboard[0].gradeLevel.replace(/_/g, ' ')} • {leaderboard[0].schoolBoard}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-amber-200/80">
                      <div className="text-2xl font-bold text-amber-900">{leaderboard[0].totalPoints} pts</div>
                      <p className="text-[11px] text-amber-800 mt-0.5 font-medium">
                        {leaderboard[0].attendanceCount} sessions • {leaderboard[0].homeworkCompletedCount} homeworks • {leaderboard[0].badgeCount} badges
                      </p>
                    </div>
                  </div>
                )}

                {leaderboard[2] && (
                  <div className="p-5 bg-white border border-stone-200/80 rounded-lg text-center order-3 flex flex-col justify-between shadow-sm">
                    <div>
                      <div className="w-8 h-8 rounded-full bg-stone-100 text-stone-700 font-semibold flex items-center justify-center mx-auto mb-2 text-sm border border-stone-300">
                        3
                      </div>
                      <span className="text-[11px] font-medium text-stone-600 block mb-1">
                        Bronze Effort Star
                      </span>
                      <h3 className="font-semibold text-stone-900 text-base">{leaderboard[2].fullName}</h3>
                      <p className="text-xs text-stone-500 font-mono">
                        {leaderboard[2].gradeLevel.replace(/_/g, ' ')} • {leaderboard[2].schoolBoard}
                      </p>
                    </div>
                    <div className="mt-4 pt-3 border-t border-stone-100">
                      <div className="text-2xl font-bold text-stone-800">{leaderboard[2].totalPoints} pts</div>
                      <p className="text-[11px] text-stone-500 mt-0.5">
                        {leaderboard[2].attendanceCount} sessions • {leaderboard[2].badgeCount} badges
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden">
              <div className="p-4 border-b border-stone-200/70 bg-stone-50/70">
                <h3 className="font-semibold text-stone-900 text-sm">
                  Complete Student Effort Standings ({leaderboard.length} Students)
                </h3>
                <p className="text-xs text-stone-500">
                  Rankings update automatically with attendance, completed homework, and positive observations.
                </p>
              </div>

              {leaderboard.length === 0 ? (
                <EmptyState
                  icon={<Trophy className="w-7 h-7 text-stone-400" />}
                  title="No Leaderboard Data Yet"
                  description="As volunteers record sessions, homework, and praise, effort points will appear here."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-stone-50 text-stone-600 font-semibold text-xs border-b border-stone-200">
                      <tr>
                        <th className="py-3 px-4">Rank</th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Class & Board</th>
                        <th className="py-3 px-4">Sessions</th>
                        <th className="py-3 px-4">Homework</th>
                        <th className="py-3 px-4">Badges</th>
                        <th className="py-3 px-4 text-right">Total Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {leaderboard.map((entry) => (
                        <tr key={entry.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-3 px-4 font-semibold text-stone-700">#{entry.rank}</td>
                          <td className="py-3 px-4">
                            <span className="font-medium text-stone-900 block">{entry.fullName}</span>
                            <span className="text-[11px] text-stone-400 font-mono">{entry.registrationNumber}</span>
                          </td>
                          <td className="py-3 px-4">
                            <Badge variant="outline" size="sm">
                              {entry.gradeLevel.replace(/_/g, ' ')}
                            </Badge>
                            <span className="text-xs text-stone-500 ml-1.5">{entry.schoolBoard}</span>
                          </td>
                          <td className="py-3 px-4 text-stone-700">{entry.attendanceCount} attended</td>
                          <td className="py-3 px-4 text-stone-700">{entry.homeworkCompletedCount} checked</td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1">
                              {entry.badges.length > 0 ? (
                                entry.badges.map((b: any) => (
                                  <span
                                    key={b.id}
                                    title={b.title}
                                    className="w-5 h-5 rounded-full bg-stone-100 text-stone-700 text-[10px] font-bold flex items-center justify-center border border-stone-200"
                                  >
                                    🏅
                                  </span>
                                ))
                              ) : (
                                <span className="text-xs text-stone-400 italic">None yet</span>
                              )}
                            </div>
                          </td>
                          <td className="py-3 px-4 text-right">
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                              +{entry.totalPoints} pts
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'badges' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-semibold text-stone-900">Achievement Badges Catalog</h3>
                <p className="text-xs text-stone-500">
                  Badges are unlocked automatically upon reaching effort thresholds or conferred manually by tutors.
                </p>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => {
                  setBadgeFormData({ studentId: students[0]?.id || '', badgeId: badges[0]?.id || '', notes: '' });
                  setIsAwardBadgeModalOpen(true);
                }}
              >
                <Medal className="w-3.5 h-3.5 mr-1.5" />
                Confer Badge
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {badges.map((badge) => (
                <div
                  key={badge.id}
                  className="p-5 border border-stone-200/80 bg-white rounded-lg hover:border-stone-300 transition-colors flex flex-col justify-between shadow-sm"
                >
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <div className="w-10 h-10 rounded-lg bg-stone-100 border border-stone-200 text-stone-800 flex items-center justify-center text-lg">
                        {badge.iconName === 'Flame' ? '🔥' : badge.iconName === 'Award' ? '🎖️' : '⭐'}
                      </div>
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-amber-50 text-amber-900 border border-amber-200/70">
                        {badge.requiredPoints} Points
                      </span>
                    </div>

                    <h4 className="font-semibold text-stone-900 text-sm">{badge.title}</h4>
                    <p className="text-xs text-stone-600 mt-1 leading-relaxed">{badge.description}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-[11px] text-stone-400">
                      Earned by {badge.recipientCount || 0} students
                    </span>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-xs"
                      onClick={() => {
                        setBadgeFormData({ studentId: students[0]?.id || '', badgeId: badge.id, notes: '' });
                        setIsAwardBadgeModalOpen(true);
                      }}
                    >
                      Confer Badge
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'points' && (
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-stone-900">Student Effort Points Ledger</h3>
                <p className="text-xs text-stone-500">
                  Audit trail of all points awarded for attendance, homework, and conduct.
                </p>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="text-xs bg-white border border-stone-300 rounded-md px-3 py-2 font-medium text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  <option value="ALL">All Point Categories</option>
                  <option value="ATTENDANCE">Attendance</option>
                  <option value="HOMEWORK">Homework</option>
                  <option value="ACADEMIC_IMPROVEMENT">Academic Improvement</option>
                  <option value="POSITIVE_BEHAVIOUR">Positive Behaviour</option>
                  <option value="PEER_HELP">Peer Help</option>
                  <option value="ADMINISTRATIVE_ADJUSTMENT">Admin Adjustment</option>
                </select>

                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => setIsAwardPointsModalOpen(true)}
                  icon={<PlusCircle className="w-3.5 h-3.5" />}
                >
                  Award Points
                </Button>
              </div>
            </div>

            <div className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden">
              {pointsHistory.length === 0 ? (
                <EmptyState
                  icon={<Sparkles className="w-7 h-7 text-stone-400" />}
                  title="No Points Recorded Yet"
                  description="Use the Award Effort Points button to acknowledge student persistence."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs sm:text-sm">
                    <thead className="bg-stone-50 text-stone-600 font-semibold text-xs border-b border-stone-200">
                      <tr>
                        <th className="py-3 px-4">Date</th>
                        <th className="py-3 px-4">Student</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Commendation Reason</th>
                        <th className="py-3 px-4">Awarded By</th>
                        <th className="py-3 px-4 text-right">Points</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-stone-100">
                      {pointsHistory.map((p) => (
                        <tr key={p.id} className="hover:bg-stone-50/60 transition-colors">
                          <td className="py-3 px-4 text-xs text-stone-500 font-mono whitespace-nowrap">
                            {new Date(p.awardedAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 px-4 font-medium text-stone-900 whitespace-nowrap">
                            {p.student?.fullName}
                            <span className="text-[11px] text-stone-400 font-mono block">
                              {p.student?.gradeLevel?.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 text-stone-700 border border-stone-200">
                              {p.category.replace(/_/g, ' ')}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-xs text-stone-700 max-w-xs">{p.reason}</td>
                          <td className="py-3 px-4 text-xs text-stone-500 whitespace-nowrap">
                            {p.awardedByUser?.fullName}
                          </td>
                          <td className="py-3 px-4 text-right whitespace-nowrap">
                            <span className="px-2 py-0.5 rounded text-xs font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/70">
                              +{p.points}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'certificates' && (
          <div className="space-y-6">
            <div className="bg-white p-5 border border-stone-200/80 rounded-lg shadow-sm print:hidden">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1.5">
                      Select Recipient Student
                    </label>
                    <select
                      value={certStudentId}
                      onChange={(e) => setCertStudentId(e.target.value)}
                      className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    >
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.registrationNumber}) — {s.gradeLevel.replace(/_/g, ' ')} ({s.board})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1.5">
                      Certificate Category
                    </label>
                    <select
                      value={certType}
                      onChange={(e) => setCertType(e.target.value)}
                      className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                    >
                      <option value="EFFORT_EXCELLENCE">Outstanding Effort & Growth</option>
                      <option value="CONSISTENCY_STAR">Consistent Attendance Star</option>
                      <option value="ACADEMIC_GROWTH">Academic Breakthrough & Courage</option>
                      <option value="FOUNDATIONAL_HONOR">Foundational Early Learning Honor</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    onClick={() => handleGenerateCertificate()}
                    isLoading={certLoading}
                  >
                    Refresh Preview
                  </Button>
                  <Button
                    variant="primary"
                    onClick={() => window.print()}
                    disabled={!generatedCertificate}
                    icon={<Printer className="w-3.5 h-3.5" />}
                  >
                    Print / Export PDF
                  </Button>
                </div>
              </div>
            </div>

            {generatedCertificate && (
              <div className="bg-white p-8 md:p-14 border-4 border-stone-300 rounded-xl shadow-lg max-w-4xl mx-auto text-center relative overflow-hidden print:border-2 print:shadow-none print:p-8">
                <div className="w-14 h-14 rounded-full bg-stone-100 text-stone-800 font-bold flex items-center justify-center text-2xl mx-auto border border-stone-300 mb-3">
                  🏅
                </div>

                <span className="text-xs font-medium uppercase tracking-widest text-stone-500 block">
                  {generatedCertificate.issuingOrganization}
                </span>

                <h2 className="text-2xl md:text-3xl font-serif font-bold text-stone-900 mt-2 mb-1">
                  {generatedCertificate.title}
                </h2>

                <p className="text-xs md:text-sm font-medium text-stone-600 italic">
                  {generatedCertificate.subtitle}
                </p>

                <div className="my-6">
                  <span className="text-xs text-stone-400 uppercase tracking-widest block mb-1">
                    This is proudly presented to
                  </span>
                  <div className="text-2xl md:text-3xl font-serif font-bold text-stone-900 border-b border-stone-300 pb-2 inline-block">
                    {generatedCertificate.recipient.name}
                  </div>
                  <span className="text-xs text-stone-500 font-mono mt-2 block">
                    Student ID: {generatedCertificate.recipient.registrationNumber} • {generatedCertificate.recipient.gradeLevel} • {generatedCertificate.recipient.board}
                  </span>
                </div>

                <p className="text-xs md:text-sm text-stone-700 max-w-2xl mx-auto leading-relaxed italic mb-8">
                  "{generatedCertificate.citation}"
                </p>

                <div className="flex items-center justify-center gap-6 py-3 border-y border-stone-200 max-w-md mx-auto mb-10 text-xs text-stone-700">
                  <div>
                    <span className="text-stone-900 font-bold text-sm block">
                      {generatedCertificate.recipient.totalPoints}
                    </span>
                    <span>Effort Points</span>
                  </div>
                  <div className="border-r border-stone-200 h-6"></div>
                  <div>
                    <span className="text-stone-900 font-bold text-sm block">
                      {generatedCertificate.recipient.sessionsAttended}
                    </span>
                    <span>Sessions Attended</span>
                  </div>
                  <div className="border-r border-stone-200 h-6"></div>
                  <div>
                    <span className="text-stone-900 font-bold text-sm block">
                      {generatedCertificate.recipient.badgesEarned}
                    </span>
                    <span>Badges Earned</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-8 max-w-lg mx-auto pt-4 text-center">
                  <div className="border-t border-stone-400 pt-2">
                    <span className="font-serif italic font-bold text-stone-800 text-sm block">
                      {generatedCertificate.headSignatory}
                    </span>
                    <span className="text-[11px] text-stone-500 block">
                      {generatedCertificate.headDesignation}
                    </span>
                  </div>
                  <div className="border-t border-stone-400 pt-2">
                    <span className="font-serif italic font-bold text-stone-800 text-sm block">
                      {generatedCertificate.mentorSignatory}
                    </span>
                    <span className="text-[11px] text-stone-500 block">
                      {generatedCertificate.mentorDesignation}
                    </span>
                  </div>
                </div>

                <div className="mt-8 text-[10px] text-stone-400 flex items-center justify-between border-t border-stone-100 pt-3 font-mono">
                  <span>Issued on {generatedCertificate.issueDate}</span>
                  <span>Verification ID: {generatedCertificate.certificateCode}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <Modal
          isOpen={isAwardPointsModalOpen}
          onClose={() => setIsAwardPointsModalOpen(false)}
          title="Award Student Effort Points"
          description="Acknowledge diligence, homework, breakthrough in difficult topics, or kind peer cooperation."
          maxWidth="md"
        >
          <form onSubmit={handleAwardPoints} className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Select Student *
              </label>
              <select
                required
                value={pointFormData.studentId}
                onChange={(e) => setPointFormData({ ...pointFormData, studentId: e.target.value })}
                className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                <option value="">-- Choose Student --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.registrationNumber}) — {s.gradeLevel.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Point Category *
                </label>
                <select
                  required
                  value={pointFormData.category}
                  onChange={(e) => {
                    const cat = POINT_CATEGORIES.find((c) => c.value === e.target.value);
                    setPointFormData({
                      ...pointFormData,
                      category: e.target.value,
                      points: cat ? cat.defaultPoints : 15,
                    });
                  }}
                  className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {POINT_CATEGORIES.filter((c) => c.value !== 'ADMINISTRATIVE_ADJUSTMENT' || isClubHead).map((c) => (
                    <option key={c.value} value={c.value}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Points to Credit *
                </label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  required
                  value={pointFormData.points}
                  onChange={(e) =>
                    setPointFormData({ ...pointFormData, points: parseInt(e.target.value, 10) || 0 })
                  }
                  className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Pedagogical Reason / Commendation *
              </label>
              <textarea
                required
                rows={3}
                placeholder="e.g. Completed all subtraction homework problems with careful zero-borrowing steps."
                value={pointFormData.reason}
                onChange={(e) => setPointFormData({ ...pointFormData, reason: e.target.value })}
                className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAwardPointsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Confirm & Award Points
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          isOpen={isAwardBadgeModalOpen}
          onClose={() => setIsAwardBadgeModalOpen(false)}
          title="Confer Achievement Badge"
          description="Grant an official HUHC badge of honor to a dedicated student."
          maxWidth="md"
        >
          <form onSubmit={handleAwardBadge} className="space-y-4 pt-1">
            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Select Student *
              </label>
              <select
                required
                value={badgeFormData.studentId}
                onChange={(e) => setBadgeFormData({ ...badgeFormData, studentId: e.target.value })}
                className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                <option value="">-- Choose Student --</option>
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.registrationNumber}) — {s.gradeLevel.replace(/_/g, ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Badge to Confer *
              </label>
              <select
                required
                value={badgeFormData.badgeId}
                onChange={(e) => setBadgeFormData({ ...badgeFormData, badgeId: e.target.value })}
                className="w-full text-xs bg-white border border-stone-300 rounded-md p-2 text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                <option value="">-- Choose Badge --</option>
                {badges.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.title} ({b.requiredPoints} pts threshold)
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Conferral Notes / Citation"
              placeholder="e.g. Demonstrated exceptional perseverance during Class 4 math drills."
              value={badgeFormData.notes}
              onChange={(e) => setBadgeFormData({ ...badgeFormData, notes: e.target.value })}
            />

            <div className="flex justify-end gap-2 pt-2 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAwardBadgeModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Confer Badge
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
