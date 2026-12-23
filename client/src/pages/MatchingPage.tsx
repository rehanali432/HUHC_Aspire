import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function MatchingPage() {
  const { user: currentUser } = useAuth();
  const [data, setData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState('');
  const [actionError, setActionError] = useState('');

  const loadMatchingData = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch('/api/matching');
      const d = await res.json();
      if (res.ok) {
        setData(d);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadMatchingData();
  }, []);

  const handlePairStudent = async (studentId: string, volunteerProfileId: string) => {
    setActionMessage('');
    setActionError('');
    try {
      const res = await apiFetch('/api/matching', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, volunteerProfileId, subject: 'Mathematics' }),
      });
      const resData = await res.json();
      if (!res.ok) {
        setActionError(resData.error || 'Failed to create pairing');
        return;
      }
      setActionMessage('Pairing proposed successfully and queued for approval!');
      loadMatchingData();
    } catch {
      setActionError('Server error creating pairing');
    }
  };

  const handleApprovalAction = async (assignmentId: string, action: 'APPROVE' | 'REJECT') => {
    setActionMessage('');
    setActionError('');
    try {
      const res = await apiFetch('/api/matching/approve', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assignmentId, action }),
      });
      const resData = await res.json();
      if (!res.ok) {
        setActionError(resData.error || 'Failed to update approval');
        return;
      }
      setActionMessage(resData.message);
      loadMatchingData();
    } catch {
      setActionError('Server error updating approval');
    }
  };

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
            <Sparkles className="w-3 h-3 text-amber-700" />
            <span>Pedagogical Pairing Algorithm</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
            Student–Volunteer Matching & Approvals
          </h1>
          <p className="text-sm text-stone-600 mt-1">
            Match unassigned students with qualified tutors based on subject competencies, grade comfort, workload capacity, and prior continuity.
          </p>
        </div>

        {actionMessage && (
          <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>{actionMessage}</span>
          </div>
        )}

        {actionError && (
          <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{actionError}</span>
          </div>
        )}

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-56 w-full" />
          </div>
        ) : (
          <>
            {currentUser?.role === 'CLUB_HEAD' && data?.pendingAssignments?.length > 0 && (
              <div className="rounded-lg bg-amber-50/50 border border-amber-200/80 overflow-hidden shadow-subtle">
                <div className="p-4 border-b border-amber-200/70 bg-amber-100/40 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-amber-800" />
                    <h3 className="text-sm font-semibold text-amber-950">
                      Pending Club Head Approvals ({data.pendingAssignments.length})
                    </h3>
                  </div>
                  <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-amber-200/80 text-amber-900">
                    Action Required
                  </span>
                </div>
                <div className="divide-y divide-amber-200/60 p-4">
                  {data.pendingAssignments.map((pa: any) => (
                    <div
                      key={pa.id}
                      className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-stone-900">
                          Student: {pa.student.fullName} ({pa.student.standardDisplay} • {pa.student.board})
                        </p>
                        <p className="text-stone-600 mt-0.5">
                          Proposed Tutor:{' '}
                          <strong className="text-stone-900 font-medium">{pa.volunteerProfile.user.fullName}</strong> • Subject: {pa.subject}
                        </p>
                        <span className="text-[11px] text-stone-400 mt-0.5 block font-mono">
                          Requested: {new Date(pa.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => handleApprovalAction(pa.id, 'APPROVE')}
                          icon={<CheckCircle2 className="w-3.5 h-3.5" />}
                        >
                          Approve Pairing
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-rose-700 border-rose-300 hover:bg-rose-50"
                          onClick={() => handleApprovalAction(pa.id, 'REJECT')}
                          icon={<XCircle className="w-3.5 h-3.5" />}
                        >
                          Decline
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-base font-semibold text-stone-900">Unassigned Students Radar</h2>
                  <p className="text-xs text-stone-500">
                    {data?.unassignedStudentsCount || 0} students currently without an active 1-on-1 tutoring link
                  </p>
                </div>
                <span className="text-xs text-stone-500 bg-stone-100 px-2.5 py-1 rounded-md border border-stone-200">
                  Multi-Factor Compatibility Model
                </span>
              </div>

              {!data?.recommendations || data.recommendations.length === 0 ? (
                <EmptyState
                  icon={<CheckCircle2 className="w-7 h-7 text-emerald-600" />}
                  title="All students matched!"
                  description="Every active student is currently assigned to a weekly volunteer cohort and tutor."
                />
              ) : (
                <div className="space-y-5">
                  {data.recommendations.map((item: any) => (
                    <div
                      key={item.student.id}
                      className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden"
                    >
                      <div className="p-4 sm:p-5 bg-stone-50/60 border-b border-stone-200/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-stone-900 text-base">
                              {item.student.fullName}
                            </span>
                            <Badge variant="outline" size="sm">
                              {item.student.standardDisplay} • {item.student.board}
                            </Badge>
                          </div>
                          <p className="text-xs text-stone-500 mt-1">
                            Preferred Subjects: {item.student.preferredSubjects?.join(', ') || 'All general'}
                          </p>
                          {item.student.learningDifficultyNotes && (
                            <p className="text-xs text-rose-800 mt-1">
                              <span className="font-semibold">Pedagogical Friction:</span> {item.student.learningDifficultyNotes}
                            </p>
                          )}
                        </div>

                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-50 text-amber-900 border border-amber-200/70 self-start sm:self-auto">
                          Awaiting Placement
                        </span>
                      </div>

                      <div className="p-4 sm:p-5">
                        <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-3">
                          Top Recommended Volunteer Matches
                        </span>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                          {item.topMatches.map((match: any) => (
                            <div
                              key={match.volunteerUserId}
                              className={`p-4 rounded-lg border transition-all flex flex-col justify-between ${
                                match.hasConflict
                                  ? 'border-rose-200 bg-rose-50/30'
                                  : 'border-stone-200 bg-white hover:border-stone-300 hover:shadow-card'
                              }`}
                            >
                              <div>
                                <div className="flex items-center justify-between mb-2">
                                  <span className="font-semibold text-sm text-stone-900">
                                    {match.volunteerName}
                                  </span>
                                  <span
                                    className={`text-xs font-semibold px-2 py-0.5 rounded-full ${
                                      match.totalScore >= 80
                                        ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                                        : match.totalScore >= 60
                                        ? 'bg-sky-50 text-sky-800 border border-sky-200/70'
                                        : 'bg-amber-50 text-amber-800 border border-amber-200/70'
                                    }`}
                                  >
                                    {match.totalScore}% Fit
                                  </span>
                                </div>

                                <div className="space-y-1 text-xs text-stone-600 mb-4">
                                  {match.reasons.map((r: string, idx: number) => (
                                    <p key={idx} className="flex items-center gap-1.5">
                                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 shrink-0" />
                                      <span>{r}</span>
                                    </p>
                                  ))}
                                  {match.hasConflict && (
                                    <p className="text-rose-800 font-medium mt-1">
                                      ⚠️ {match.conflictDetails}
                                    </p>
                                  )}
                                </div>
                              </div>

                              <Button
                                variant="primary"
                                size="sm"
                                className="w-full text-xs"
                                disabled={match.hasConflict || !match.volunteerProfileId}
                                onClick={() => handlePairStudent(item.student.id, match.volunteerProfileId)}
                                icon={<UserCheck className="w-3.5 h-3.5" />}
                              >
                                Pair with {match.volunteerName.split(' ')[0]}
                              </Button>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </>
        )}
      </div>
    </AppShell>
  );
}
