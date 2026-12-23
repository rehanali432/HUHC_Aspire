import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Sparkles, CalendarDays, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function VolunteerDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/dashboard/volunteer');
      const d = await res.json();
      if (!res.ok) {
        setError(d.error || 'Failed to load Volunteer dashboard');
      } else {
        setData(d);
      }
    } catch {
      setError('Unable to reach server. Please retry.');
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  const profile = data?.profile;
  const assignedGroups = data?.assignedGroups || [];
  const activeStudents = data?.activeStudents || [];
  const pendingHomeworks = data?.pendingHomeworks || [];
  const recentHandovers = data?.recentHandovers || [];
  const completedSessionsCount = data?.completedSessionsCount || 0;

  return (
    <AppShell user={user}>
      <div className="space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs font-medium text-stone-500">
                {new Date().toLocaleDateString('en-IN', {
                  weekday: 'long',
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
              <span className="text-stone-300">•</span>
              <span className="text-xs font-semibold text-slate-800">
                Volunteer Teaching Portal
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight">
              Hello, {user?.fullName.split(' ')[0]}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl leading-relaxed">
              Check yesterday's handovers before teaching today. No student's struggle should ever be lost across volunteer rotations.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link to="/sessions/what-to-teach">
              <Button
                variant="amber"
                size="md"
                className="font-semibold"
                icon={<Sparkles className="w-4 h-4 text-amber-100" />}
              >
                What Should I Teach Today?
              </Button>
            </Link>
            <Link to="/sessions">
              <Button variant="outline" size="md">
                View My Sessions
              </Button>
            </Link>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 flex items-center justify-between gap-3 text-xs text-rose-800">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
              <span>{error}</span>
            </div>
            <Button variant="outline" size="xs" onClick={loadDashboard}>
              Retry
            </Button>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-44 w-full rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Skeleton className="h-72 lg:col-span-2 rounded-xl" />
              <Skeleton className="h-72 rounded-xl" />
            </div>
          </div>
        ) : (
          <>
            {assignedGroups.length > 0 ? (
              <div className="p-4 sm:p-5 rounded-xl border border-stone-200/80 bg-white shadow-subtle">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-stone-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-stone-100 flex items-center justify-center text-slate-900 shrink-0">
                      <CalendarDays className="w-5 h-5 text-slate-700" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h2 className="text-sm sm:text-base font-semibold text-slate-900">
                          {assignedGroups[0].name}
                        </h2>
                        <Badge variant="neutral" size="sm">
                          {assignedGroups[0].dayOfWeek}s
                        </Badge>
                      </div>
                      <p className="text-xs text-stone-500 mt-0.5">
                        {assignedGroups[0].timeSlotStart} – {assignedGroups[0].timeSlotEnd} · Location: {assignedGroups[0].locationCenter}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Link to="/sessions">
                      <Button variant="secondary" size="xs">
                        Start Session Log
                      </Button>
                    </Link>
                  </div>
                </div>

                <div className="pt-3.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-2">
                    Students In Your Cohort ({activeStudents.length})
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {activeStudents.map((s: any) => (
                      <div
                        key={s.id}
                        className="p-3 rounded-lg border border-stone-200/70 bg-stone-50/40 hover:bg-white hover:border-stone-300 transition-all flex flex-col justify-between"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="font-semibold text-xs text-slate-900">{s.fullName}</span>
                            <span className="text-[10px] text-stone-500">{s.standardDisplay || s.gradeLevel?.replace(/_/g, ' ')}</span>
                          </div>
                          <p className="text-[11px] text-stone-600 mt-1 line-clamp-2">
                            {s.teachingRecords?.[0]?.keyDifficulties ? (
                              <span className="text-rose-800 font-medium">
                                Struggle: {s.teachingRecords[0].keyDifficulties}
                              </span>
                            ) : (
                              'Ready for scheduled topic lesson'
                            )}
                          </p>
                        </div>

                        <div className="pt-2 mt-2 border-t border-stone-100 flex items-center justify-between text-[11px]">
                          <span className="text-stone-400 font-mono text-[10px]">
                            {s.board || 'CBSE'}
                          </span>
                          <Link
                            to={`/sessions/what-to-teach?studentId=${s.id}`}
                            className="text-amber-800 font-semibold hover:underline"
                          >
                            Teach Today →
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <Card>
                <CardContent className="p-6 text-center text-xs text-stone-500">
                  You are not currently assigned to a weekly cohort. Browse the roster or contact your Club Head.
                </CardContent>
              </Card>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Recent Continuity Handovers</CardTitle>
                      <CardDescription>
                        What the previous groups recorded for your students
                      </CardDescription>
                    </div>
                    <Link to="/sessions/what-to-teach">
                      <Button variant="ghost" size="xs">
                        What Should I Teach? →
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="p-0 divide-y divide-stone-100">
                    {recentHandovers.length === 0 ? (
                      <p className="text-xs text-stone-400 py-6 text-center">
                        No handovers submitted yet.
                      </p>
                    ) : (
                      recentHandovers.map((handover: any) => (
                        <div
                          key={handover.id}
                          className="p-4 hover:bg-stone-50/50 transition-colors space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="font-semibold text-slate-900 block">
                                {handover.student.fullName}
                              </span>
                              <span className="text-stone-500">
                                Topic: <strong className="text-slate-800">{handover.lastTaughtTopic}</strong> ({handover.lastTaughtSubject})
                              </span>
                            </div>

                            <Badge
                              variant={
                                handover.recordedUnderstanding === 'STRUGGLING'
                                  ? 'struggling'
                                  : handover.recordedUnderstanding === 'DEVELOPING'
                                  ? 'developing'
                                  : 'mastered'
                              }
                              size="sm"
                            >
                              {handover.recordedUnderstanding}
                            </Badge>
                          </div>

                          <div className="p-2.5 bg-stone-50 rounded-lg space-y-1 border border-stone-100">
                            {handover.strugglingPoints && (
                              <p className="text-rose-900 font-medium">
                                <span className="text-rose-600 font-bold">Struggle: </span>
                                {handover.strugglingPoints}
                              </p>
                            )}
                            <p className="text-stone-700">
                              <span className="text-stone-500 font-semibold">Recommended drill: </span>
                              {handover.recommendedNextLesson}
                            </p>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-stone-400 pt-0.5">
                            <span>
                              Logged by {handover.fromSession?.reportedByUser?.fullName || 'Volunteer'} ({handover.fromSession?.group?.name})
                            </span>
                            <Link
                              to={`/sessions/what-to-teach?studentId=${handover.studentId}`}
                              className="font-medium text-amber-800 hover:underline"
                            >
                              Open Teaching Briefing →
                            </Link>
                          </div>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>
              </div>

              <div className="space-y-6">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle>Homework to Check</CardTitle>
                      <Link to="/homework">
                        <span className="text-xs text-stone-500 hover:text-slate-900">View All →</span>
                      </Link>
                    </div>
                    <CardDescription>Pending submissions awaiting your feedback</CardDescription>
                  </CardHeader>
                  <CardContent className="p-0 divide-y divide-stone-100 text-xs">
                    {pendingHomeworks.length === 0 ? (
                      <p className="p-4 text-stone-400 text-center">
                        All homework evaluated. Good job!
                      </p>
                    ) : (
                      pendingHomeworks.map((hw: any) => (
                        <div key={hw.id} className="p-3.5 space-y-1.5 hover:bg-stone-50/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{hw.student.fullName}</span>
                            <Badge variant="warning" size="sm">
                              Pending Review
                            </Badge>
                          </div>
                          <p className="text-stone-600 font-medium">{hw.title}</p>
                          <Link
                            to="/homework"
                            className="inline-block text-[11px] text-indigo-700 font-medium hover:underline pt-0.5"
                          >
                            Evaluate & Award Points →
                          </Link>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>My Tutoring Service Hours</CardTitle>
                    <CardDescription>Safe weekly workload tracking</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-medium mb-1 text-slate-700">
                        <span>Weekly Assigned Hours</span>
                        <span className="font-semibold text-slate-900">
                          {profile?.currentWorkloadHours || 2} / {profile?.maxHoursPerWeek || 6} hrs cap
                        </span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-emerald-600 h-1.5 rounded-full"
                          style={{
                            width: `${Math.min(
                              100,
                              ((profile?.currentWorkloadHours || 2) / (profile?.maxHoursPerWeek || 6)) * 100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-stone-500 text-[11px]">
                      <span>Total Sessions Attended:</span>
                      <span className="font-semibold text-slate-800">{completedSessionsCount} sessions</span>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
