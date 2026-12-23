import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import {
  Sparkles,
  Search,
  AlertCircle,
  CheckCircle2,
  Clock,
  Lightbulb,
  Check,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function WhatToTeachPage() {
  const [searchParams] = useSearchParams();
  const initialStudentId = searchParams.get('studentId') || '';
  const { user: currentUser } = useAuth();

  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState(initialStudentId);
  const [briefing, setBriefing] = useState<any>(null);
  const [isLoadingBriefing, setIsLoadingBriefing] = useState(false);
  const [searchFilter, setSearchFilter] = useState('');
  const [isAcknowledged, setIsAcknowledged] = useState(false);

  useEffect(() => {
    apiFetch('/api/students')
      .then((res) => res.json())
      .then((d) => {
        if (d.students) {
          setStudents(d.students);
          if (!selectedStudentId && d.students.length > 0) {
            setSelectedStudentId(d.students[0].id);
          }
        }
      })
      .catch((err) => console.error('Failed to fetch students:', err));
  }, []);

  useEffect(() => {
    if (selectedStudentId) {
      loadBriefing(selectedStudentId);
      setIsAcknowledged(false);
    }
  }, [selectedStudentId]);

  const loadBriefing = async (id: string) => {
    setIsLoadingBriefing(true);
    try {
      const res = await apiFetch(`/api/continuity/${id}`);
      const data = await res.json();
      if (res.ok) {
        setBriefing(data.briefing);
      } else {
        setBriefing(null);
      }
    } catch (err) {
      console.error('Error fetching continuity briefing:', err);
      setBriefing(null);
    } finally {
      setIsLoadingBriefing(false);
    }
  };

  const filteredStudents = students.filter(
    (s) =>
      s.fullName.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.registrationNumber.toLowerCase().includes(searchFilter.toLowerCase()) ||
      s.standardDisplay.toLowerCase().includes(searchFilter.toLowerCase())
  );

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-5xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <Sparkles className="w-3 h-3 text-amber-700" />
                <span>Zero-Loss Teaching Continuity Protocol</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                What Should I Teach Today?
              </h1>
              <p className="text-sm text-stone-600 mt-1 max-w-2xl">
                Automated pedagogical briefing across volunteer rotations. Instantly pulls previous volunteer logs, specific student friction points, and recommended lesson sequence.
              </p>
            </div>

            {briefing?.student && (
              <div className="bg-stone-50 border border-stone-200/80 px-4 py-2.5 rounded-lg shrink-0">
                <span className="text-[10px] uppercase font-semibold text-stone-500 tracking-wider block">
                  Active Student Memo
                </span>
                <span className="text-sm font-semibold text-stone-900 block">
                  {briefing.student.fullName}
                </span>
                <span className="text-xs text-stone-500">
                  {briefing.student.standardDisplay} • {briefing.student.board}
                </span>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-stone-200/80 rounded-lg p-3.5 shadow-sm flex flex-col sm:flex-row items-center gap-3">
          <div className="relative w-full sm:flex-1">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search student by name, roll number, or grade..."
              value={searchFilter}
              onChange={(e) => setSearchFilter(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-stone-50/50 border border-stone-300 rounded-md text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:bg-white"
            />
          </div>

          <div className="w-full sm:w-72">
            <select
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              {filteredStudents.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.fullName} ({s.standardDisplay} • {s.board})
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoadingBriefing ? (
          <div className="space-y-4">
            <Skeleton className="h-40 w-full" />
            <Skeleton className="h-60 w-full" />
          </div>
        ) : !briefing ? (
          <EmptyState
            icon={<Sparkles className="w-7 h-7 text-stone-400" />}
            title="Select a student"
            description="Choose a student above to inspect their teaching handover briefing."
          />
        ) : (
          <div className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden">
            <div className="p-4 sm:p-5 border-b border-stone-200/80 bg-stone-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-stone-200 text-stone-800 flex items-center justify-center font-bold text-sm">
                  {briefing.student.fullName.charAt(0)}
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-serif font-bold text-stone-900">
                    {briefing.student.fullName}
                  </h2>
                  <p className="text-xs text-stone-500 font-mono">
                    Reg: {briefing.student.registrationNumber} • {briefing.student.standardDisplay} ({briefing.student.board}) • {briefing.student.mediumOfInstruction} Medium
                  </p>
                </div>
              </div>

              {briefing.lastSession ? (
                <span
                  className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold ${
                    briefing.lastSession.understandingLevel === 'STRUGGLING'
                      ? 'bg-rose-50 text-rose-800 border border-rose-200/80'
                      : briefing.lastSession.understandingLevel === 'DEVELOPING'
                      ? 'bg-amber-50 text-amber-800 border border-amber-200/80'
                      : briefing.lastSession.understandingLevel === 'PROFICIENT'
                      ? 'bg-sky-50 text-sky-800 border border-sky-200/80'
                      : 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                  }`}
                >
                  Understanding: {briefing.lastSession.understandingLevel}
                </span>
              ) : (
                <Badge variant="outline" size="sm">
                  First Session
                </Badge>
              )}
            </div>

            <div className="p-5 sm:p-6 space-y-6">
              {briefing.lastSession ? (
                <div className="p-4 rounded-lg border border-stone-200 bg-stone-50/50 space-y-3">
                  <div className="flex items-center justify-between flex-wrap gap-2 text-xs">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                      Previous Session Handover Log
                    </span>
                    <span className="text-stone-500 flex items-center gap-1 text-[11px]">
                      <Clock className="w-3.5 h-3.5 text-stone-400" />
                      Taught by <strong className="text-stone-800 font-medium">{briefing.lastSession.volunteerName}</strong> ({briefing.lastSession.groupName}) on {new Date(briefing.lastSession.sessionDate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="text-xs sm:text-sm text-stone-700 space-y-2">
                    <p>
                      <strong className="text-stone-900 font-medium">Topics Covered:</strong>{' '}
                      {briefing.lastSession.topicsCovered}
                    </p>

                    {briefing.lastSession.keyDifficulties && (
                      <div className="p-3 rounded-md bg-rose-50 border border-rose-200/80 text-rose-800 text-xs flex items-start gap-2">
                        <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                        <div>
                          <strong className="block font-semibold">Identified Struggle Area:</strong>
                          <span>{briefing.lastSession.keyDifficulties}</span>
                        </div>
                      </div>
                    )}

                    {briefing.lastSession.strengthsObserved && (
                      <p className="text-emerald-800 text-xs">
                        <strong className="font-medium text-emerald-900">Observed Strengths:</strong> {briefing.lastSession.strengthsObserved}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-lg border border-sky-200 bg-sky-50/40 text-xs text-sky-900">
                  <strong className="font-semibold">New Student Notice:</strong> No prior session records found. Conduct a foundational baseline diagnostic to assess current reading and numeracy levels.
                </div>
              )}

              <div>
                <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-2">
                  Pending Homework to Verify Today
                </span>
                {briefing.pendingHomework.length === 0 ? (
                  <p className="text-xs text-stone-400 italic">No homework currently pending check for this student.</p>
                ) : (
                  <div className="space-y-2">
                    {briefing.pendingHomework.map((hw: any) => (
                      <div
                        key={hw.id}
                        className="p-3.5 rounded-lg border border-amber-200/80 bg-amber-50/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                      >
                        <div>
                          <span className="font-semibold text-stone-900 text-xs block">{hw.title}</span>
                          <p className="text-stone-600 mt-0.5">{hw.description}</p>
                          <span className="text-[11px] text-stone-400 mt-1 block">
                            Assigned by {hw.assignedByVolunteer} • Due: {new Date(hw.dueDate).toLocaleDateString()}
                          </span>
                        </div>
                        <Link to="/homework">
                          <Button
                            variant="outline"
                            size="sm"
                            className="bg-white border-amber-300 text-amber-900 hover:bg-amber-50 shrink-0"
                          >
                            Evaluate Assignment
                          </Button>
                        </Link>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-5 rounded-lg border border-stone-200 bg-stone-50/60 space-y-3">
                <div className="flex items-center gap-2">
                  <Lightbulb className="w-4 h-4 text-amber-700" />
                  <h3 className="text-sm font-semibold text-stone-900">
                    Recommended Pedagogical Sequence for Today
                  </h3>
                </div>

                <p className="text-xs sm:text-sm font-medium text-stone-800 leading-relaxed">
                  {briefing.recommendedAction.suggestedLesson}
                </p>

                <div className="space-y-2 pt-2 border-t border-stone-200">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block">
                    Tutor Action Checklist:
                  </span>
                  {briefing.recommendedAction.focusPoints.map((pt: string, idx: number) => (
                    <div key={idx} className="flex items-start gap-2 text-xs text-stone-700">
                      <Check className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{pt}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-stone-200">
                <span className="text-xs text-stone-400">
                  Briefing synthesized directly from persistent database records.
                </span>

                <Button
                  variant={isAcknowledged ? 'primary' : 'outline'}
                  size="md"
                  onClick={() => setIsAcknowledged(true)}
                  icon={<CheckCircle2 className="w-4 h-4" />}
                >
                  {isAcknowledged ? 'Briefing Acknowledged ✓' : 'Acknowledge Briefing & Begin Teaching'}
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </AppShell>
  );
}
