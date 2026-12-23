import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  Plus,
  Sparkles,
  ClipboardList,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  MapPin,
  Check,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function SessionsPage() {
  const { user: currentUser } = useAuth();
  const [sessions, setSessions] = useState<any[]>([]);
  const [groups, setGroups] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);
  const [scheduleSubmitting, setScheduleSubmitting] = useState(false);
  const [scheduleError, setScheduleError] = useState('');
  const [scheduleData, setScheduleData] = useState({
    groupId: '',
    sessionDate: new Date().toISOString().split('T')[0],
    startTime: '16:00',
    endTime: '18:00',
    generalNotes: '',
  });

  const [activeLiveSession, setActiveLiveSession] = useState<any>(null);
  const [runnerTab, setRunnerTab] = useState<'attendance' | 'teaching'>('attendance');
  const [teachingRecordData, setTeachingRecordData] = useState({
    studentId: '',
    subject: 'Mathematics',
    chapterOrUnit: 'Chapter 3: Operations',
    topicsCovered: '',
    understandingLevel: 'DEVELOPING',
    keyDifficulties: '',
    strengthsObserved: '',
    homeworkAssignedText: '',
    homeworkDueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
    recommendedNextTopic: '',
    volunteerFeedback: '',
  });
  const [runnerMessage, setRunnerMessage] = useState('');
  const [runnerError, setRunnerError] = useState('');

  const loadSessions = async () => {
    setIsLoading(true);
    try {
      const url =
        statusFilter === 'ALL'
          ? '/api/sessions'
          : `/api/sessions?status=${statusFilter}`;
      const res = await apiFetch(url);
      const data = await res.json();
      if (res.ok) setSessions(data.sessions || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadSessions();
    apiFetch('/api/groups')
      .then((res) => res.json())
      .then((d) => {
        if (d.groups) {
          setGroups(d.groups);
          if (d.groups.length > 0) {
            setScheduleData((prev) => ({ ...prev, groupId: d.groups[0].id }));
          }
        }
      });
  }, [statusFilter]);

  const handleScheduleSession = async (e: React.FormEvent) => {
    e.preventDefault();
    setScheduleError('');
    setScheduleSubmitting(true);
    try {
      const res = await apiFetch('/api/sessions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scheduleData),
      });
      const data = await res.json();
      if (!res.ok) {
        setScheduleError(data.error || 'Failed to schedule session');
        setScheduleSubmitting(false);
        return;
      }
      setIsScheduleModalOpen(false);
      setScheduleSubmitting(false);
      loadSessions();
    } catch {
      setScheduleError('Error scheduling session');
      setScheduleSubmitting(false);
    }
  };

  const handleRecordStudentProgress = async (e: React.FormEvent) => {
    e.preventDefault();
    setRunnerError('');
    setRunnerMessage('');

    if (!teachingRecordData.studentId) {
      setRunnerError('Please select a student from the cohort.');
      return;
    }

    try {
      const res = await apiFetch(`/api/sessions/${activeLiveSession.id}/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(teachingRecordData),
      });
      const data = await res.json();
      if (!res.ok) {
        setRunnerError(data.error || 'Failed to record student progress');
        return;
      }

      setRunnerMessage('Progress record and homework saved successfully!');
      setTeachingRecordData((prev) => ({
        ...prev,
        topicsCovered: '',
        keyDifficulties: '',
        strengthsObserved: '',
        homeworkAssignedText: '',
        recommendedNextTopic: '',
      }));
      loadSessions();
    } catch {
      setRunnerError('Error recording student progress');
    }
  };

  const handleSubmitFinalReport = async () => {
    if (!window.confirm('Submit session report? This will automatically compile teaching handovers for subsequent volunteer groups.')) {
      return;
    }
    setRunnerError('');
    setRunnerMessage('');

    try {
      const res = await apiFetch(`/api/sessions/${activeLiveSession.id}/submit-report`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ generalNotes: 'Session completed with full handovers generated.' }),
      });
      const data = await res.json();
      if (!res.ok) {
        setRunnerError(data.error || 'Failed to submit report');
        return;
      }
      alert(`Report submitted! ${data.handoversCount} student handovers compiled for next groups.`);
      setActiveLiveSession(null);
      loadSessions();
    } catch {
      setRunnerError('Error submitting report');
    }
  };

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <ClipboardList className="w-3 h-3 text-amber-700" />
                <span>Classroom Operations</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Teaching Sessions & Continuity Hub
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Execute live teaching slots, capture real-time student understanding, and automate handovers for subsequent volunteer rotations.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Link to="/sessions/what-to-teach">
                <Button
                  variant="outline"
                  size="md"
                  className="border-amber-300 bg-amber-50/50 text-amber-900 hover:bg-amber-100"
                  icon={<Sparkles className="w-4 h-4 text-amber-700" />}
                >
                  What Should I Teach Today?
                </Button>
              </Link>
              {currentUser?.role === 'CLUB_HEAD' && (
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setIsScheduleModalOpen(true)}
                  icon={<Plus className="w-4 h-4" />}
                >
                  Schedule Session
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 bg-stone-50/70 p-1.5 rounded-lg border border-stone-200/70 w-fit">
          <button
            onClick={() => setStatusFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              statusFilter === 'ALL'
                ? 'bg-stone-900 text-white shadow-subtle'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            All Sessions
          </button>
          <button
            onClick={() => setStatusFilter('SCHEDULED')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              statusFilter === 'SCHEDULED'
                ? 'bg-stone-900 text-white shadow-subtle'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            Upcoming / Active
          </button>
          <button
            onClick={() => setStatusFilter('COMPLETED')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              statusFilter === 'COMPLETED'
                ? 'bg-stone-900 text-white shadow-subtle'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            Completed & Handed Over
          </button>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : sessions.length === 0 ? (
          <EmptyState
            icon={<ClipboardList className="w-7 h-7 text-stone-400" />}
            title="No teaching sessions found"
            description="Schedule a teaching session for a weekly cohort to begin logging attendance and student handovers."
            actionLabel={currentUser?.role === 'CLUB_HEAD' ? 'Schedule Session' : undefined}
            onAction={() => setIsScheduleModalOpen(true)}
          />
        ) : (
          <div className="space-y-3">
            {sessions.map((session) => (
              <div
                key={session.id}
                className="bg-white border border-stone-200/80 rounded-lg p-5 shadow-sm hover:border-stone-300 transition-colors flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-2">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span
                      className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                        session.status === 'COMPLETED'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                          : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                      }`}
                    >
                      {session.status}
                    </span>
                    <span className="font-semibold text-stone-900 text-base">
                      {session.group.name}
                    </span>
                    <span className="text-xs text-stone-300">•</span>
                    <span className="text-xs text-stone-500 font-mono flex items-center gap-1">
                      <CalendarDays className="w-3.5 h-3.5 text-stone-400" />
                      {new Date(session.sessionDate).toLocaleDateString()}
                    </span>
                    <span className="text-xs text-stone-500 font-mono">
                      ({session.startTime} – {session.endTime})
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-stone-500 flex-wrap">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-stone-400" />
                      {session.group.locationCenter || 'Campus Center'}
                    </span>
                    <span>•</span>
                    <span>
                      Reported by: <strong className="text-stone-700 font-medium">{session.reportedByUser?.fullName || 'Pending'}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-3 text-xs text-stone-500 pt-0.5">
                    <span>
                      <strong className="text-stone-800">{session.teachingRecords?.length || 0}</strong> student records logged
                    </span>
                    <span>•</span>
                    <span>
                      <strong className="text-stone-800">{session.studentAttendances?.length || 0}</strong> attendances verified
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 self-start md:self-auto">
                  {session.status === 'SCHEDULED' ? (
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => {
                        setActiveLiveSession(session);
                        setRunnerMessage('');
                        setRunnerError('');
                        if (session.group.studentLinks?.length > 0) {
                          setTeachingRecordData((prev) => ({
                            ...prev,
                            studentId: session.group.studentLinks[0].studentId,
                          }));
                        }
                      }}
                      icon={<Sparkles className="w-3.5 h-3.5" />}
                    >
                      Launch Live Runner
                    </Button>
                  ) : (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setActiveLiveSession(session);
                        setRunnerMessage('');
                        setRunnerError('');
                      }}
                    >
                      View Handover Records
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          isOpen={isScheduleModalOpen}
          onClose={() => setIsScheduleModalOpen(false)}
          title="Schedule Teaching Session"
          description="Select a volunteer cohort and specify session date and time."
          maxWidth="md"
        >
          <form onSubmit={handleScheduleSession} className="space-y-3 pt-1">
            {scheduleError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{scheduleError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Volunteer Group *
              </label>
              <select
                value={scheduleData.groupId}
                onChange={(e) => setScheduleData({ ...scheduleData, groupId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                required
              >
                {groups.map((g) => (
                  <option key={g.id} value={g.id}>
                    {g.name} ({g.dayOfWeek} • {g.timeSlotStart}–{g.timeSlotEnd})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Session Date *"
              type="date"
              value={scheduleData.sessionDate}
              onChange={(e) => setScheduleData({ ...scheduleData, sessionDate: e.target.value })}
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Start Time"
                value={scheduleData.startTime}
                onChange={(e) => setScheduleData({ ...scheduleData, startTime: e.target.value })}
                required
              />
              <Input
                label="End Time"
                value={scheduleData.endTime}
                onChange={(e) => setScheduleData({ ...scheduleData, endTime: e.target.value })}
                required
              />
            </div>

            <Input
              label="Session Focus / Notes"
              placeholder="e.g. Diagnostic on Subtraction and Fractions"
              value={scheduleData.generalNotes}
              onChange={(e) => setScheduleData({ ...scheduleData, generalNotes: e.target.value })}
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsScheduleModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={scheduleSubmitting}>
                Confirm & Schedule
              </Button>
            </div>
          </form>
        </Modal>

        {activeLiveSession && (
          <Modal
            isOpen={!!activeLiveSession}
            onClose={() => setActiveLiveSession(null)}
            title={`Live Session Runner: ${activeLiveSession.group.name}`}
            description={`${new Date(activeLiveSession.sessionDate).toLocaleDateString()} (${activeLiveSession.startTime} – ${activeLiveSession.endTime})`}
            maxWidth="2xl"
          >
            <div className="space-y-4 pt-1">
              {runnerMessage && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{runnerMessage}</span>
                </div>
              )}

              {runnerError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{runnerError}</span>
                </div>
              )}

              <div className="flex items-center gap-2 border-b border-stone-200 pb-2">
                <button
                  onClick={() => setRunnerTab('attendance')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    runnerTab === 'attendance'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  1. Roster Attendance
                </button>
                <button
                  onClick={() => setRunnerTab('teaching')}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors ${
                    runnerTab === 'teaching'
                      ? 'bg-stone-900 text-white'
                      : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                  }`}
                >
                  2. Student Teaching & Handover
                </button>
              </div>

              {runnerTab === 'attendance' && (
                <div className="space-y-4">
                  <div>
                    <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-600 mb-2">
                      Cohort Students ({activeLiveSession.group.studentLinks?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {activeLiveSession.group.studentLinks?.map((sl: any) => (
                        <div
                          key={sl.id}
                          className="p-3 rounded-lg border border-stone-200 bg-stone-50/50 flex items-center justify-between text-xs"
                        >
                          <span className="font-medium text-stone-900">
                            {sl.student.fullName} ({sl.student.standardDisplay} • {sl.student.board})
                          </span>
                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                            <Check className="w-3 h-3 text-emerald-600" />
                            Marked Present
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="pt-3 border-t border-stone-200 flex justify-end">
                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => setRunnerTab('teaching')}
                      icon={<ArrowRight className="w-3.5 h-3.5" />}
                    >
                      Proceed to Teaching Progress
                    </Button>
                  </div>
                </div>
              )}

              {runnerTab === 'teaching' && (
                <form onSubmit={handleRecordStudentProgress} className="space-y-3">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-medium text-stone-700 mb-1.5">
                        Select Student *
                      </label>
                      <select
                        value={teachingRecordData.studentId}
                        onChange={(e) =>
                          setTeachingRecordData({
                            ...teachingRecordData,
                            studentId: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                        required
                      >
                        <option value="">-- Choose Student --</option>
                        {activeLiveSession.group.studentLinks?.map((sl: any) => (
                          <option key={sl.studentId} value={sl.studentId}>
                            {sl.student.fullName} ({sl.student.standardDisplay})
                          </option>
                        ))}
                      </select>
                    </div>

                    <Input
                      label="Subject *"
                      value={teachingRecordData.subject}
                      onChange={(e) =>
                        setTeachingRecordData({
                          ...teachingRecordData,
                          subject: e.target.value,
                        })
                      }
                      placeholder="Mathematics"
                      required
                    />
                  </div>

                  <Input
                    label="Topics Covered Today *"
                    value={teachingRecordData.topicsCovered}
                    onChange={(e) =>
                      setTeachingRecordData({
                        ...teachingRecordData,
                        topicsCovered: e.target.value,
                      })
                    }
                    placeholder="e.g. Addition with carrying; Subtraction with borrowing"
                    required
                  />

                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1.5">
                      Observed Understanding Level *
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        { id: 'STRUGGLING', label: 'Struggling', color: 'border-rose-300 bg-rose-50 text-rose-800' },
                        { id: 'DEVELOPING', label: 'Developing', color: 'border-amber-300 bg-amber-50 text-amber-800' },
                        { id: 'PROFICIENT', label: 'Proficient', color: 'border-sky-300 bg-sky-50 text-sky-800' },
                        { id: 'MASTERED', label: 'Mastered', color: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
                      ].map((lvl) => (
                        <button
                          key={lvl.id}
                          type="button"
                          onClick={() =>
                            setTeachingRecordData({
                              ...teachingRecordData,
                              understandingLevel: lvl.id,
                            })
                          }
                          className={`p-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                            teachingRecordData.understandingLevel === lvl.id
                              ? `${lvl.color} ring-2 ring-stone-800`
                              : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                          }`}
                        >
                          {lvl.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <Input
                      label="Specific Difficulties Observed"
                      value={teachingRecordData.keyDifficulties}
                      onChange={(e) =>
                        setTeachingRecordData({
                          ...teachingRecordData,
                          keyDifficulties: e.target.value,
                        })
                      }
                      placeholder="e.g. Confused when borrowing across zero (503 - 147)"
                    />

                    <Input
                      label="Strengths Observed"
                      value={teachingRecordData.strengthsObserved}
                      onChange={(e) =>
                        setTeachingRecordData({
                          ...teachingRecordData,
                          strengthsObserved: e.target.value,
                        })
                      }
                      placeholder="e.g. Fast at single-digit mental addition"
                    />
                  </div>

                  <Input
                    label="Assigned Homework (Auto-Creates Task)"
                    value={teachingRecordData.homeworkAssignedText}
                    onChange={(e) =>
                      setTeachingRecordData({
                        ...teachingRecordData,
                        homeworkAssignedText: e.target.value,
                      })
                    }
                    placeholder="e.g. Exercise 3.2 Questions 1 to 5"
                  />

                  <Input
                    label="Recommended Next Lesson (Handover for Next Group) *"
                    value={teachingRecordData.recommendedNextTopic}
                    onChange={(e) =>
                      setTeachingRecordData({
                        ...teachingRecordData,
                        recommendedNextTopic: e.target.value,
                      })
                    }
                    placeholder="e.g. Revise subtraction borrowing drills with zero placeholders before moving to word problems"
                    required
                  />

                  <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={handleSubmitFinalReport}
                    >
                      Submit Final Report & Generate Handovers
                    </Button>

                    <Button type="submit" variant="primary" size="sm" icon={<Plus className="w-3.5 h-3.5" />}>
                      Save Record for Student
                    </Button>
                  </div>
                </form>
              )}
            </div>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}
