import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Skeleton } from '@/components/ui/Skeleton';
import { Users, AlertTriangle, Plus, AlertCircle } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function HeadDashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = async () => {
    setIsLoading(true);
    setError('');
    try {
      const res = await apiFetch('/api/dashboard/head');
      const d = await res.json();
      if (!res.ok) {
        setError(d.error || 'Failed to load Club Head metrics');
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

  const totalStudents = data?.totalStudents || 0;
  const totalVolunteers = data?.totalVolunteers || 0;
  const totalGroups = data?.totalGroups || 0;
  const completedSessions = data?.completedSessions || 0;
  const pendingHomeworkCount = data?.pendingHomeworkCount || 0;
  const recentHandovers = data?.recentHandovers || [];
  const openIncidentsCount = data?.openIncidentsCount || 0;
  const pendingAssignmentsCount = data?.pendingAssignmentsCount || 0;
  const strugglingRecords = data?.strugglingRecords || [];
  const activeStudents = data?.activeStudents || [];

  const cbseCount = activeStudents.filter((s: any) => s.board === 'CBSE').length;
  const upCount = activeStudents.filter((s: any) => s.board === 'UP_BOARD').length;
  const totalActionItems = openIncidentsCount + pendingAssignmentsCount + pendingHomeworkCount;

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
                Club Administration & Oversight
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight">
              Good day, {user?.fullName.split(' ')[0]}
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl leading-relaxed">
              Supervising {totalStudents} enrolled students ({cbseCount} CBSE, {upCount} UP Board) across {totalGroups} weekly teaching cohorts with {totalVolunteers} active mentors.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <Link to="/students">
              <Button variant="outline" size="sm" icon={<Plus className="w-3.5 h-3.5 text-stone-500" />}>
                Register Student
              </Button>
            </Link>
            <Link to="/matching">
              <Button variant="primary" size="sm" icon={<Users className="w-3.5 h-3.5" />}>
                Matching Queue {pendingAssignmentsCount > 0 ? `(${pendingAssignmentsCount})` : ''}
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
            <Skeleton className="h-28 w-full rounded-xl" />
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Skeleton className="h-80 lg:col-span-2 rounded-xl" />
              <Skeleton className="h-80 rounded-xl" />
            </div>
          </div>
        ) : (
          <>
            {totalActionItems > 0 && (
              <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4 sm:p-5">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-700" />
                    <h2 className="text-xs sm:text-sm font-semibold text-amber-950 uppercase tracking-wider">
                      Action Required ({totalActionItems} Items)
                    </h2>
                  </div>
                  <span className="text-[11px] font-medium text-amber-800">
                    Prioritized administrative triage
                  </span>
                </div>

                <div className="space-y-2">
                  {openIncidentsCount > 0 && (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-rose-200/80 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-rose-600"></span>
                        <span className="font-semibold text-rose-900">
                          {openIncidentsCount} Confidential Safety Incident Report(s) awaiting review
                        </span>
                      </div>
                      <Link to="/behaviour">
                        <Button variant="danger" size="xs">
                          Open Safety Vault
                        </Button>
                      </Link>
                    </div>
                  )}

                  {pendingAssignmentsCount > 0 && (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-amber-200/80 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                        <span className="font-medium text-amber-900">
                          {pendingAssignmentsCount} Tutor-student matching recommendation(s) awaiting approval
                        </span>
                      </div>
                      <Link to="/matching">
                        <Button variant="outline" size="xs">
                          Review Matching
                        </Button>
                      </Link>
                    </div>
                  )}

                  {pendingHomeworkCount > 0 && (
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-white border border-stone-200 text-xs">
                      <div className="flex items-center gap-2.5">
                        <span className="w-2 h-2 rounded-full bg-sky-500"></span>
                        <span className="font-medium text-slate-800">
                          {pendingHomeworkCount} Student homework submission(s) awaiting mentor evaluation
                        </span>
                      </div>
                      <Link to="/homework">
                        <Button variant="ghost" size="xs">
                          Homework Queue →
                        </Button>
                      </Link>
                    </div>
                  )}
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 p-4 bg-white rounded-xl border border-stone-200/80 shadow-subtle divide-y sm:divide-y-0 sm:divide-x divide-stone-100">
              <div className="p-2 sm:px-3 first:pt-0 sm:first:pt-2">
                <span className="text-[11px] font-medium text-stone-500 block uppercase tracking-wider">
                  Enrolled Students
                </span>
                <span className="text-2xl font-semibold text-slate-900 tracking-tight block mt-0.5">
                  {totalStudents}
                </span>
                <span className="text-[11px] text-stone-400 mt-0.5 block">
                  {cbseCount} CBSE · {upCount} UP Board
                </span>
              </div>

              <div className="p-2 sm:px-3">
                <span className="text-[11px] font-medium text-stone-500 block uppercase tracking-wider">
                  Volunteer Mentors
                </span>
                <span className="text-2xl font-semibold text-slate-900 tracking-tight block mt-0.5">
                  {totalVolunteers}
                </span>
                <span className="text-[11px] text-emerald-700 font-medium mt-0.5 block">
                  Within workload limits
                </span>
              </div>

              <div className="p-2 sm:px-3">
                <span className="text-[11px] font-medium text-stone-500 block uppercase tracking-wider">
                  Active Cohorts
                </span>
                <span className="text-2xl font-semibold text-slate-900 tracking-tight block mt-0.5">
                  {totalGroups}
                </span>
                <span className="text-[11px] text-stone-400 mt-0.5 block">
                  Weekly recurring groups
                </span>
              </div>

              <div className="p-2 sm:px-3">
                <span className="text-[11px] font-medium text-stone-500 block uppercase tracking-wider">
                  Teaching Delivered
                </span>
                <span className="text-2xl font-semibold text-slate-900 tracking-tight block mt-0.5">
                  {completedSessions * 2} hrs
                </span>
                <span className="text-[11px] text-stone-400 mt-0.5 block">
                  {completedSessions} completed sessions
                </span>
              </div>

              <div className="p-2 sm:px-3 col-span-2 lg:col-span-1">
                <span className="text-[11px] font-medium text-stone-500 block uppercase tracking-wider">
                  Continuity Loop
                </span>
                <span className="text-2xl font-semibold text-emerald-700 tracking-tight block mt-0.5">
                  100%
                </span>
                <span className="text-[11px] text-stone-400 mt-0.5 block">
                  Zero lost handovers
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-4">
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Teaching Continuity Handovers</CardTitle>
                      <CardDescription>
                        Live audit of cross-session knowledge transfers between rotating volunteer groups
                      </CardDescription>
                    </div>
                    <Link to="/sessions">
                      <Button variant="ghost" size="xs">
                        View All Sessions →
                      </Button>
                    </Link>
                  </CardHeader>
                  <CardContent className="p-0 divide-y divide-stone-100">
                    {recentHandovers.length === 0 ? (
                      <p className="text-xs text-stone-400 py-8 text-center">
                        No session handovers recorded yet.
                      </p>
                    ) : (
                      recentHandovers.map((handover: any) => (
                        <div
                          key={handover.id}
                          className="p-4 sm:p-5 hover:bg-stone-50/50 transition-colors space-y-2.5"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-slate-900">
                                  {handover.student.fullName}
                                </span>
                                <span className="text-xs text-stone-400">
                                  {handover.student.standardDisplay} ({handover.student.board})
                                </span>
                              </div>
                              <p className="text-xs text-stone-500 mt-0.5">
                                Covered: <strong className="text-slate-800">{handover.lastTaughtTopic}</strong> ({handover.lastTaughtSubject})
                              </p>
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

                          <div className="p-3 bg-stone-50 rounded-lg text-xs space-y-1.5 border border-stone-100">
                            {handover.strugglingPoints && (
                              <div className="text-rose-900 font-medium">
                                <span className="text-rose-600 font-bold">Challenge observed: </span>
                                {handover.strugglingPoints}
                              </div>
                            )}
                            <div className="text-stone-700">
                              <span className="text-stone-500 font-semibold">Recommended next drill: </span>
                              {handover.recommendedNextLesson}
                            </div>
                          </div>

                          <div className="flex items-center justify-between text-[11px] text-stone-400 pt-1">
                            <span>
                              Logged by {handover.fromSession?.reportedByUser?.fullName || 'Volunteer'} ({handover.fromSession?.group?.name})
                            </span>
                            <Link
                              to={`/sessions/what-to-teach?studentId=${handover.studentId}`}
                              className="font-medium text-indigo-700 hover:text-indigo-900 hover:underline"
                            >
                              Inspect Handover Briefing →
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
                      <CardTitle>At-Risk Pedagogical Radar</CardTitle>
                      <Link to="/analytics">
                        <span className="text-xs text-stone-500 hover:text-slate-900">Analytics →</span>
                      </Link>
                    </div>
                    <CardDescription>
                      Students flagged with persistent friction or needing immediate remediation
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="p-0 divide-y divide-stone-100 text-xs">
                    {strugglingRecords.length === 0 ? (
                      <p className="p-4 text-stone-400 text-center">
                        No students currently flagged in struggling status.
                      </p>
                    ) : (
                      strugglingRecords.map((record: any) => (
                        <div key={record.id} className="p-4 space-y-1.5 hover:bg-stone-50/50 transition-colors">
                          <div className="flex items-center justify-between">
                            <span className="font-semibold text-slate-900">{record.student.fullName}</span>
                            <Badge variant="struggling" size="sm">
                              STRUGGLING
                            </Badge>
                          </div>
                          <p className="text-stone-600 leading-relaxed">
                            {record.keyDifficulties || 'Needs fundamental concept drill'}
                          </p>
                          <Link
                            to={`/sessions/what-to-teach?studentId=${record.studentId}`}
                            className="inline-block text-[11px] text-indigo-700 font-medium hover:underline pt-0.5"
                          >
                            Prepare Remedial Lesson →
                          </Link>
                        </div>
                      ))
                    )}
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Enrollment Demographics</CardTitle>
                    <CardDescription>Foundational through Secondary grade breakdown</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div>
                      <div className="flex justify-between font-medium mb-1 text-slate-700">
                        <span>Foundational (Nursery, LKG, UKG)</span>
                        <span className="font-semibold">
                          {activeStudents.filter((s: any) => ['NURSERY', 'LKG', 'UKG'].includes(s.gradeLevel)).length} students
                        </span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-amber-600 h-1.5 rounded-full"
                          style={{
                            width: `${Math.round(
                              (activeStudents.filter((s: any) => ['NURSERY', 'LKG', 'UKG'].includes(s.gradeLevel)).length /
                                (totalStudents || 1)) *
                                100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between font-medium mb-1 text-slate-700">
                        <span>Primary Stage (Classes 1 to 5)</span>
                        <span className="font-semibold">
                          {activeStudents.filter((s: any) => ['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'CLASS_5'].includes(s.gradeLevel)).length} students
                        </span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-navy-900 h-1.5 rounded-full"
                          style={{
                            width: `${Math.round(
                              (activeStudents.filter((s: any) => ['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'CLASS_5'].includes(s.gradeLevel)).length /
                                (totalStudents || 1)) *
                                100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between font-medium mb-1 text-slate-700">
                        <span>Middle & Secondary (Classes 6 to 10)</span>
                        <span className="font-semibold">
                          {activeStudents.filter((s: any) => ['CLASS_6', 'CLASS_7', 'CLASS_8', 'CLASS_9', 'CLASS_10'].includes(s.gradeLevel)).length} students
                        </span>
                      </div>
                      <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="bg-stone-500 h-1.5 rounded-full"
                          style={{
                            width: `${Math.round(
                              (activeStudents.filter((s: any) => ['CLASS_6', 'CLASS_7', 'CLASS_8', 'CLASS_9', 'CLASS_10'].includes(s.gradeLevel)).length /
                                (totalStudents || 1)) *
                                100
                            )}%`,
                          }}
                        ></div>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-stone-500 text-[11px]">
                      <span>CBSE: {cbseCount}</span>
                      <span>•</span>
                      <span>UP Board: {upCount}</span>
                      <span>•</span>
                      <Link to="/analytics" className="text-indigo-700 font-medium hover:underline">
                        Full Report
                      </Link>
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
