import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit,
  Archive,
  Phone,
  Home,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function StudentProfilePage() {
  const navigate = useNavigate();
  const { id: studentId } = useParams<{ id: string }>();
  const { user: currentUser } = useAuth();

  const [student, setStudent] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'continuity' | 'homework' | 'assessments' | 'behaviour' | 'rewards' | 'preferences' | 'attendance'
  >('overview');

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editSubmitting, setEditSubmitting] = useState(false);
  const [editError, setEditError] = useState('');
  const [editFormData, setEditFormData] = useState<any>({});

  const loadStudentData = async () => {
    if (!studentId) return;
    setIsLoading(true);
    try {
      const res = await apiFetch(`/api/students/${studentId}`);
      const data = await res.json();
      if (res.ok) {
        setStudent(data.student);
        setEditFormData({
          fullName: data.student.fullName,
          gradeLevel: data.student.gradeLevel,
          board: data.student.board,
          schoolName: data.student.schoolName || '',
          mediumOfInstruction: data.student.mediumOfInstruction,
          guardianName: data.student.guardianName,
          guardianPhone: data.student.guardianPhone,
          guardianRelation: data.student.guardianRelation,
          address: data.student.address || '',
          specialNotes: data.student.specialNotes || '',
          preferredTeachingStyle: data.student.preferences?.preferredTeachingStyle || '',
          learningDifficultyNotes: data.student.preferences?.learningDifficultyNotes || '',
        });
      }
    } catch (err) {
      console.error('Error fetching student:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadStudentData();
  }, [studentId]);

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setEditError('');
    setEditSubmitting(true);

    try {
      const res = await apiFetch(`/api/students/${studentId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(editFormData),
      });

      const data = await res.json();
      if (!res.ok) {
        setEditError(data.error || 'Failed to update student profile');
        setEditSubmitting(false);
        return;
      }

      setIsEditModalOpen(false);
      setEditSubmitting(false);
      loadStudentData();
    } catch {
      setEditError('Server error updating student');
      setEditSubmitting(false);
    }
  };

  const handleArchiveStudent = async () => {
    if (!window.confirm(`Are you sure you want to archive student ${student.fullName}? Historical records will be preserved.`)) {
      return;
    }

    try {
      const res = await apiFetch(`/api/students/${studentId}`, { method: 'DELETE' });
      const data = await res.json();
      if (res.ok) {
        navigate('/students');
      } else {
        alert(data.error || 'Failed to archive student');
      }
    } catch {
      alert('Error archiving student');
    }
  };

  if (isLoading || !currentUser) {
    return (
      <AppShell user={currentUser}>
        <div className="p-4 sm:p-6 max-w-5xl mx-auto space-y-4">
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-32 w-full" />
          <Skeleton className="h-64 w-full" />
        </div>
      </AppShell>
    );
  }

  if (!student) {
    return (
      <AppShell user={currentUser}>
        <div className="text-center py-12">
          <p className="text-stone-500 text-sm">Student record not found.</p>
          <Link to="/students" className="mt-3 inline-block">
            <Button variant="outline" size="sm">
              Back to Directory
            </Button>
          </Link>
        </div>
      </AppShell>
    );
  }

  const isClubHead = currentUser.role === 'CLUB_HEAD';
  const latestHandover = student.handovers?.[0];
  const totalPoints = student.points?.reduce((acc: number, p: any) => acc + p.points, 0) || 0;
  const sessionsCount = student.attendances?.length || 0;
  const presentCount = student.attendances?.filter((a: any) => a.status === 'PRESENT').length || 0;
  const attendanceRate = sessionsCount > 0 ? Math.round((presentCount / sessionsCount) * 100) : 100;

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <Link
            to="/students"
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-slate-900 font-medium transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Student Directory</span>
          </Link>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="xs"
              onClick={() => setIsEditModalOpen(true)}
              icon={<Edit className="w-3.5 h-3.5" />}
            >
              Edit Profile
            </Button>
            {isClubHead && student.status === 'ACTIVE' && (
              <Button
                variant="danger"
                size="xs"
                onClick={handleArchiveStudent}
                icon={<Archive className="w-3.5 h-3.5" />}
              >
                Archive
              </Button>
            )}
          </div>
        </div>

        <div className="p-5 sm:p-6 bg-white rounded-xl border border-stone-200/80 shadow-subtle flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-4">
            <div className="w-14 h-14 rounded-full bg-navy-900 text-white flex items-center justify-center font-serif text-xl font-bold shrink-0">
              {student.fullName.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-xl sm:text-2xl font-serif font-bold text-slate-900 tracking-tight">
                  {student.fullName}
                </h1>
                <Badge variant="neutral" size="sm">
                  {student.standardDisplay}
                </Badge>
                <Badge variant="outline" size="sm" className="font-mono text-[10px]">
                  {student.registrationNumber}
                </Badge>
                {student.status === 'ARCHIVED' && (
                  <Badge variant="danger" size="sm">
                    ARCHIVED
                  </Badge>
                )}
              </div>

              <div className="flex items-center gap-2 text-xs text-stone-500 mt-1 flex-wrap font-medium">
                <span className="text-slate-800">{student.board === 'CBSE' ? 'CBSE Board' : 'UP Board'}</span>
                <span>•</span>
                <span>{student.mediumOfInstruction} Medium</span>
                {student.schoolName && (
                  <>
                    <span>•</span>
                    <span className="truncate max-w-[220px]">{student.schoolName}</span>
                  </>
                )}
              </div>

              <div className="flex items-center gap-3 text-xs text-stone-500 mt-2 flex-wrap">
                <span className="flex items-center gap-1">
                  <Phone className="w-3 h-3 text-stone-400" />
                  {student.guardianName} ({student.guardianPhone})
                </span>
                {student.address && (
                  <>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Home className="w-3 h-3 text-stone-400" />
                      {student.address}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <div className="shrink-0 flex items-center gap-2 self-start sm:self-auto">
            <Link to={`/sessions/what-to-teach?studentId=${student.id}`}>
              <Button
                variant="amber"
                size="sm"
                className="font-medium"
                icon={<Sparkles className="w-3.5 h-3.5 text-amber-100" />}
              >
                What to Teach Today?
              </Button>
            </Link>
          </div>
        </div>

        <div className="flex items-center gap-1 border-b border-stone-200/80 overflow-x-auto text-xs font-medium">
          {[
            { id: 'overview', label: 'Overview Synthesis' },
            { id: 'continuity', label: `Teaching History (${student.teachingRecords?.length || 0})` },
            { id: 'homework', label: `Homework (${student.homeworkAssignments?.length || 0})` },
            { id: 'assessments', label: `Tests & Gradebook (${student.assessmentResults?.length || 0})` },
            { id: 'behaviour', label: `Behaviour (${student.behaviourObservations?.length || 0})` },
            { id: 'rewards', label: `Rewards & Badges (${student.badgeAwards?.length || 0})` },
            { id: 'preferences', label: 'Learning Preferences' },
            { id: 'attendance', label: `Attendance (${attendanceRate}%)` },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`pb-2.5 px-3 whitespace-nowrap border-b-2 transition-colors ${
                activeTab === tab.id
                  ? 'border-slate-900 text-slate-900 font-semibold'
                  : 'border-transparent text-stone-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              {latestHandover ? (
                <Card>
                  <CardHeader className="bg-amber-50/50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-amber-700" />
                        <CardTitle className="text-amber-950">Active Handover Recommendation</CardTitle>
                      </div>
                      <Badge
                        variant={
                          latestHandover.recordedUnderstanding === 'STRUGGLING'
                            ? 'struggling'
                            : latestHandover.recordedUnderstanding === 'DEVELOPING'
                              ? 'developing'
                              : 'mastered'
                        }
                        size="sm"
                      >
                        {latestHandover.recordedUnderstanding}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3 text-xs">
                    <div>
                      <span className="text-stone-400 font-semibold uppercase text-[10px] tracking-wider block">
                        Last Topic Covered
                      </span>
                      <p className="font-semibold text-slate-900 text-sm mt-0.5">
                        {latestHandover.lastTaughtTopic} ({latestHandover.lastTaughtSubject})
                      </p>
                    </div>

                    {latestHandover.strugglingPoints && (
                      <div className="p-3 bg-rose-50 border border-rose-200/70 rounded-lg text-rose-900">
                        <span className="font-semibold block text-rose-700">Specific Friction Point:</span>
                        <p className="mt-0.5">{latestHandover.strugglingPoints}</p>
                      </div>
                    )}

                    <div className="p-3 bg-stone-50 border border-stone-200/70 rounded-lg text-slate-800">
                      <span className="font-semibold block text-stone-600">Recommended Next Step:</span>
                      <p className="mt-0.5">{latestHandover.recommendedNextLesson}</p>
                    </div>

                    {latestHandover.assignedHomeworkBrief && (
                      <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-stone-600">
                        <span>
                          Assigned Homework: <strong>{latestHandover.assignedHomeworkBrief}</strong>
                        </span>
                        <Link to={`/sessions/what-to-teach?studentId=${student.id}`}>
                          <Button variant="outline" size="xs">
                            Start Lesson →
                          </Button>
                        </Link>
                      </div>
                    )}
                  </CardContent>
                </Card>
              ) : (
                <EmptyState
                  icon={<Sparkles className="w-5 h-5 text-stone-400" />}
                  title="No sessions logged yet"
                  description="When a volunteer records their first teaching session, handovers and struggle notes will appear here."
                />
              )}

              <Card>
                <CardHeader>
                  <CardTitle>Academic Summary & History</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-xs">
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-3 bg-stone-50 rounded-lg border border-stone-100">
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-stone-400">Total Effort Points</span>
                      <span className="text-lg font-bold text-slate-900 block mt-0.5">+{totalPoints} pts</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-stone-400">Attendance Rate</span>
                      <span className="text-lg font-bold text-slate-900 block mt-0.5">{attendanceRate}%</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-semibold text-stone-400">Badges Unlocked</span>
                      <span className="text-lg font-bold text-slate-900 block mt-0.5">
                        {student.badgeAwards?.length || 0} badges
                      </span>
                    </div>
                  </div>

                  {student.preferences?.learningDifficultyNotes && (
                    <div className="p-3 rounded-lg border border-stone-200/70 bg-white">
                      <span className="font-semibold text-slate-900 block">Initial Teacher Notes:</span>
                      <p className="text-stone-600 mt-1 leading-relaxed">
                        {student.preferences.learningDifficultyNotes}
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-5">
              <Card>
                <CardHeader>
                  <CardTitle>Assigned Volunteer Cohort</CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-2">
                  {student.groupAssignments?.length > 0 ? (
                    student.groupAssignments.map((ga: any) => (
                      <div key={ga.id} className="p-3 bg-stone-50 rounded-lg border border-stone-100 space-y-1">
                        <span className="font-semibold text-slate-900 block">{ga.group?.name}</span>
                        <span className="text-stone-500 block">
                          {ga.group?.dayOfWeek}s · {ga.group?.timeSlotStart} – {ga.group?.timeSlotEnd}
                        </span>
                        <span className="text-stone-400 text-[11px] block">{ga.group?.locationCenter}</span>
                      </div>
                    ))
                  ) : (
                    <p className="text-stone-400">No active group assignment.</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Badges & Milestones</CardTitle>
                </CardHeader>
                <CardContent className="text-xs space-y-2">
                  {student.badgeAwards?.length > 0 ? (
                    <div className="space-y-2">
                      {student.badgeAwards.map((award: any) => (
                        <div key={award.id} className="p-2.5 bg-stone-50 rounded-lg border border-stone-100 flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center font-bold text-sm shrink-0">
                            🏅
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900 block">{award.badge?.title}</span>
                            <span className="text-[10px] text-stone-500 block">{award.notes || 'Milestone achieved'}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-stone-400">No milestone badges conferred yet.</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </div>
        )}

        {activeTab === 'continuity' && (
          <Card>
            <CardHeader>
              <CardTitle>Detailed Session Teaching Records</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-stone-100 text-xs">
              {!student.teachingRecords?.length ? (
                <p className="p-6 text-center text-stone-400">No recorded sessions for this student.</p>
              ) : (
                student.teachingRecords.map((record: any) => (
                  <div key={record.id} className="p-4 space-y-2 hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="font-semibold text-slate-900 text-sm block">
                          {record.topicsCovered}
                        </span>
                        <span className="text-stone-500">
                          {record.subject} · {new Date(record.createdAt).toLocaleDateString('en-IN')}
                        </span>
                      </div>
                      <Badge
                        variant={
                          record.understandingLevel === 'STRUGGLING'
                            ? 'struggling'
                            : record.understandingLevel === 'DEVELOPING'
                              ? 'developing'
                              : 'mastered'
                        }
                        size="sm"
                      >
                        {record.understandingLevel}
                      </Badge>
                    </div>

                    {record.keyDifficulties && (
                      <p className="text-rose-900 bg-rose-50/60 p-2 rounded border border-rose-200/50">
                        <strong className="text-rose-700">Friction point: </strong>
                        {record.keyDifficulties}
                      </p>
                    )}

                    {record.strengthsObserved && (
                      <p className="text-emerald-900 bg-emerald-50/60 p-2 rounded border border-emerald-200/50">
                        <strong className="text-emerald-700">Strengths: </strong>
                        {record.strengthsObserved}
                      </p>
                    )}

                    <div className="text-[11px] text-stone-400 pt-1">
                      Mentor: {record.volunteer?.fullName || 'Volunteer'}
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'homework' && (
          <Card>
            <CardHeader>
              <CardTitle>Assigned Homework & Practice Drills</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-stone-100 text-xs">
              {!student.homeworkAssignments?.length ? (
                <p className="p-6 text-center text-stone-400">No homework assigned yet.</p>
              ) : (
                student.homeworkAssignments.map((hw: any) => (
                  <div key={hw.id} className="p-4 space-y-1.5 hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-900 text-sm">{hw.title}</span>
                      <Badge variant={hw.status === 'EVALUATED' ? 'success' : 'warning'} size="sm">
                        {hw.status}
                      </Badge>
                    </div>
                    <p className="text-stone-600">{hw.description}</p>
                    {hw.evaluationFeedback && (
                      <p className="p-2 bg-stone-50 rounded border border-stone-100 text-slate-800">
                        <strong>Mentor Feedback:</strong> {hw.evaluationFeedback}
                      </p>
                    )}
                    <span className="text-[11px] text-stone-400 block pt-1">
                      Due: {new Date(hw.dueDate).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'assessments' && (
          <Card>
            <CardHeader>
              <CardTitle>Academic Diagnostic Tests & Gradebook</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-stone-100 text-xs">
              {!student.assessmentResults?.length ? (
                <p className="p-6 text-center text-stone-400">No test results recorded yet.</p>
              ) : (
                student.assessmentResults.map((result: any) => (
                  <div key={result.id} className="p-4 space-y-1.5 hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-semibold text-slate-900 text-sm block">
                          {result.assessment?.title || 'Academic Assessment'}
                        </span>
                        <span className="text-stone-500">
                          {result.assessment?.subject} · Marks: {result.marksObtained} / {result.assessment?.maxMarks || 20}
                        </span>
                      </div>
                      <Badge variant="neutral" size="sm" className="text-xs font-semibold">
                        {result.percentage}% ({result.grade || 'Passed'})
                      </Badge>
                    </div>

                    {result.areasForImprovement && (
                      <p className="text-amber-900 bg-amber-50/60 p-2 rounded border border-amber-200/50">
                        <strong>Areas for improvement: </strong>
                        {result.areasForImprovement}
                      </p>
                    )}

                    <span className="text-[11px] text-stone-400 block pt-1">
                      Evaluated on: {new Date(result.recordedAt).toLocaleDateString('en-IN')}
                    </span>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'behaviour' && (
          <Card>
            <CardHeader>
              <CardTitle>Positive Behaviour & Classroom Observations</CardTitle>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-stone-100 text-xs">
              {!student.behaviourObservations?.length ? (
                <p className="p-6 text-center text-stone-400">No behaviour observations logged.</p>
              ) : (
                student.behaviourObservations.map((obs: any) => (
                  <div key={obs.id} className="p-4 space-y-1.5 hover:bg-stone-50/50 transition-colors">
                    <div className="flex items-center justify-between">
                      <Badge variant={obs.observationType === 'POSITIVE' ? 'success' : 'neutral'} size="sm">
                        {obs.observationType.replace(/_/g, ' ')}
                      </Badge>
                      <span className="text-[11px] text-stone-400">
                        {new Date(obs.createdAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <p className="text-slate-800 font-medium">{obs.description}</p>
                    {obs.positiveReinforcementGiven && (
                      <p className="p-2 bg-emerald-50 rounded border border-emerald-100 text-emerald-900">
                        <strong>Praise Given:</strong> {obs.positiveReinforcementGiven}
                      </p>
                    )}
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'rewards' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Effort Points Ledger</CardTitle>
                <span className="font-bold text-sm text-slate-900">Total: +{totalPoints} pts</span>
              </div>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-stone-100 text-xs">
              {!student.points?.length ? (
                <p className="p-6 text-center text-stone-400">No points credited yet.</p>
              ) : (
                student.points.map((p: any) => (
                  <div key={p.id} className="p-3.5 flex items-center justify-between hover:bg-stone-50/50">
                    <div>
                      <span className="font-semibold text-slate-900 block">{p.reason}</span>
                      <span className="text-[11px] text-stone-400">
                        Category: {p.category.replace(/_/g, ' ')} · {new Date(p.awardedAt).toLocaleDateString('en-IN')}
                      </span>
                    </div>
                    <Badge variant="success" size="sm" className="font-bold">
                      +{p.points} pts
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'preferences' && (
          <Card>
            <CardHeader>
              <CardTitle>Learning Profile & Pedagogical Notes</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-100">
                  <span className="text-stone-400 font-semibold block uppercase text-[10px]">Preferred Teaching Style</span>
                  <p className="font-medium text-slate-800 mt-1">
                    {student.preferences?.preferredTeachingStyle || 'Visual & Concrete manipulative drills'}
                  </p>
                </div>
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-100">
                  <span className="text-stone-400 font-semibold block uppercase text-[10px]">Language Preference</span>
                  <p className="font-medium text-slate-800 mt-1">
                    {student.preferences?.languagePreference || 'Hindi Medium'}
                  </p>
                </div>
              </div>

              {student.specialNotes && (
                <div className="p-3 bg-stone-50 rounded-lg border border-stone-100">
                  <span className="text-stone-400 font-semibold block uppercase text-[10px]">Special Considerations</span>
                  <p className="text-slate-800 mt-1">{student.specialNotes}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}

        {activeTab === 'attendance' && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Session Attendance Record</CardTitle>
                <span className="text-xs text-stone-500 font-medium">Rate: {attendanceRate}%</span>
              </div>
            </CardHeader>
            <CardContent className="p-0 divide-y divide-stone-100 text-xs">
              {!student.attendances?.length ? (
                <p className="p-6 text-center text-stone-400">No attendance records found.</p>
              ) : (
                student.attendances.map((att: any) => (
                  <div key={att.id} className="p-3.5 flex items-center justify-between hover:bg-stone-50/50">
                    <div>
                      <span className="font-semibold text-slate-900 block">
                        {att.session?.group?.name || 'Teaching Session'}
                      </span>
                      <span className="text-[11px] text-stone-400">
                        {att.session?.sessionDate ? new Date(att.session.sessionDate).toLocaleDateString('en-IN') : 'Scheduled'}
                      </span>
                    </div>
                    <Badge variant={att.status === 'PRESENT' ? 'success' : 'danger'} size="sm">
                      {att.status}
                    </Badge>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        )}

        <Modal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          title="Edit Student Information"
          description="Update official school, guardian, and learning preference details."
          maxWidth="xl"
        >
          <form onSubmit={handleUpdateStudent} className="space-y-4 text-xs">
            {editError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg font-medium">
                {editError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Full Name *"
                required
                value={editFormData.fullName || ''}
                onChange={(e) => setEditFormData({ ...editFormData, fullName: e.target.value })}
              />
              <Input
                label="School Name"
                value={editFormData.schoolName || ''}
                onChange={(e) => setEditFormData({ ...editFormData, schoolName: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Grade Level</label>
                <select
                  value={editFormData.gradeLevel || 'CLASS_1'}
                  onChange={(e) => setEditFormData({ ...editFormData, gradeLevel: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
                >
                  <option value="NURSERY">Nursery</option>
                  <option value="LKG">LKG</option>
                  <option value="UKG">UKG</option>
                  <option value="CLASS_1">Class 1</option>
                  <option value="CLASS_2">Class 2</option>
                  <option value="CLASS_3">Class 3</option>
                  <option value="CLASS_4">Class 4</option>
                  <option value="CLASS_5">Class 5</option>
                  <option value="CLASS_6">Class 6</option>
                  <option value="CLASS_7">Class 7</option>
                  <option value="CLASS_8">Class 8</option>
                  <option value="CLASS_9">Class 9</option>
                  <option value="CLASS_10">Class 10</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Board</label>
                <select
                  value={editFormData.board || 'CBSE'}
                  onChange={(e) => setEditFormData({ ...editFormData, board: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
                >
                  <option value="CBSE">CBSE Board</option>
                  <option value="UP_BOARD">UP Board (State)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Medium</label>
                <select
                  value={editFormData.mediumOfInstruction || 'HINDI'}
                  onChange={(e) => setEditFormData({ ...editFormData, mediumOfInstruction: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
                >
                  <option value="HINDI">Hindi</option>
                  <option value="ENGLISH">English</option>
                  <option value="BILINGUAL">Bilingual</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Guardian Name"
                value={editFormData.guardianName || ''}
                onChange={(e) => setEditFormData({ ...editFormData, guardianName: e.target.value })}
              />
              <Input
                label="Guardian Phone"
                value={editFormData.guardianPhone || ''}
                onChange={(e) => setEditFormData({ ...editFormData, guardianPhone: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Learning Difficulty / Observations
              </label>
              <textarea
                rows={2}
                value={editFormData.learningDifficultyNotes || ''}
                onChange={(e) => setEditFormData({ ...editFormData, learningDifficultyNotes: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-800/10"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsEditModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={editSubmitting}>
                Save Changes
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
