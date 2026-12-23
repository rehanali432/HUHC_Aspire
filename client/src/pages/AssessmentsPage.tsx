import React, { useState, useEffect } from 'react';
import {
  BookOpen,
  Plus,
  Award,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { GRADE_LEVELS } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function AssessmentsPage() {
  const { user: currentUser } = useAuth();
  const [assessments, setAssessments] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedType, setSelectedType] = useState('ALL');
  const [selectedGrade, setSelectedGrade] = useState('ALL');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');
  const [createData, setCreateData] = useState({
    title: '',
    assessmentType: 'WEEKLY_TEST',
    gradeLevel: 'CLASS_4',
    board: 'CBSE',
    subject: 'Mathematics',
    testDate: new Date().toISOString().split('T')[0],
    maxMarks: '25',
    passingMarks: '10',
    topicsCovered: '',
  });

  const [activeAssessment, setActiveAssessment] = useState<any>(null);
  const [scoreData, setScoreData] = useState({
    studentId: '',
    marksObtained: '20',
    areasOfStrength: 'Column addition alignment',
    areasForImprovement: 'Borrowing across zero in subtraction',
  });
  const [scoreSubmitting, setScoreSubmitting] = useState(false);
  const [scoreError, setScoreError] = useState('');
  const [scoreSuccess, setScoreSuccess] = useState('');

  const loadAssessments = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (selectedType !== 'ALL') params.set('type', selectedType);
      if (selectedGrade !== 'ALL') params.set('gradeLevel', selectedGrade);

      const res = await apiFetch(`/api/assessments?${params.toString()}`);
      const data = await res.json();
      if (res.ok) setAssessments(data.assessments || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadAssessments();
    apiFetch('/api/students')
      .then((res) => res.json())
      .then((d) => {
        if (d.students) setStudents(d.students);
      });
  }, [selectedType, selectedGrade]);

  const handleCreateAssessment = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreateSubmitting(true);
    try {
      const res = await apiFetch('/api/assessments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createData),
      });
      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || 'Failed to create assessment');
        setCreateSubmitting(false);
        return;
      }
      setIsCreateModalOpen(false);
      setCreateSubmitting(false);
      loadAssessments();
    } catch {
      setCreateError('Error creating assessment');
      setCreateSubmitting(false);
    }
  };

  const handleRecordScore = async (e: React.FormEvent) => {
    e.preventDefault();
    setScoreError('');
    setScoreSuccess('');
    setScoreSubmitting(true);
    try {
      const res = await apiFetch(`/api/assessments/${activeAssessment.id}/results`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scoreData),
      });
      const data = await res.json();
      if (!res.ok) {
        setScoreError(data.error || 'Failed to record test score');
        setScoreSubmitting(false);
        return;
      }
      setScoreSuccess('Result saved & academic performance updated!');
      setScoreSubmitting(false);
      loadAssessments();
      const refreshed = await apiFetch('/api/assessments');
      const refreshedData = await refreshed.json();
      const match = refreshedData.assessments?.find((a: any) => a.id === activeAssessment.id);
      if (match) setActiveAssessment(match);
    } catch {
      setScoreError('Error saving test result');
      setScoreSubmitting(false);
    }
  };

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <Award className="w-3 h-3 text-amber-700" />
                <span>Academic Diagnostics & Tests</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Academic Assessments & Gradebook
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Weekly quizzes, chapter diagnostics, and unit tests across CBSE and UP Board curricula.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsCreateModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Create Assessment
            </Button>
          </div>
        </div>

        <div className="bg-white border border-stone-200/80 rounded-lg p-3.5 shadow-sm flex flex-col sm:flex-row items-center gap-3">
          <div className="w-full sm:w-56">
            <label className="block text-[11px] font-medium text-stone-500 mb-1">
              Assessment Type
            </label>
            <select
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-800 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              <option value="ALL">All Test Types</option>
              <option value="WEEKLY_TEST">Weekly Tests</option>
              <option value="MONTHLY_TEST">Monthly Exams</option>
              <option value="CHAPTER_ASSESSMENT">Chapter Diagnostics</option>
            </select>
          </div>

          <div className="w-full sm:w-60">
            <label className="block text-[11px] font-medium text-stone-500 mb-1">
              Grade Level
            </label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-800 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              <option value="ALL">All Grades (Nursery - 10)</option>
              {GRADE_LEVELS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-24 w-full" />
          </div>
        ) : assessments.length === 0 ? (
          <EmptyState
            icon={<BookOpen className="w-7 h-7 text-stone-400" />}
            title="No assessments found"
            description="Create a diagnostic test or unit exam to record student performance."
            actionLabel="Create Assessment"
            onAction={() => setIsCreateModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {assessments.map((test) => (
              <div
                key={test.id}
                className="bg-white border border-stone-200/80 rounded-lg shadow-sm flex flex-col justify-between overflow-hidden hover:border-stone-300 transition-colors"
              >
                <div>
                  <div className="bg-stone-50/70 border-b border-stone-100 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-stone-200/70 text-stone-800">
                        {test.assessmentType.replace('_', ' ')}
                      </span>
                      <Badge variant="outline" size="sm">
                        {test.gradeLevel.replace('_', ' ')} • {test.board}
                      </Badge>
                    </div>
                    <h3 className="text-base font-semibold text-stone-900 mt-2">{test.title}</h3>
                    <p className="text-xs text-stone-500 font-mono mt-0.5">
                      {test.subject} • Date: {new Date(test.testDate).toLocaleDateString()}
                    </p>
                  </div>

                  <div className="p-4 sm:p-5 space-y-3 text-xs">
                    <div>
                      <span className="font-semibold text-stone-800 block">Topics Tested:</span>
                      <p className="text-stone-600 mt-0.5">{test.topicsCovered}</p>
                    </div>

                    <div className="flex items-center justify-between text-stone-500 pt-2 border-t border-stone-100 text-[11px]">
                      <span>Max Marks: {test.maxMarks}</span>
                      <span>Passing: {test.passingMarks}</span>
                      <span>
                        <strong className="text-stone-800">{test.results?.length || 0}</strong> students evaluated
                      </span>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-stone-50/50 border-t border-stone-100 flex items-center justify-between">
                  <span className="text-[11px] text-stone-400">Stored in gradebook</span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => {
                      setActiveAssessment(test);
                      setScoreError('');
                      setScoreSuccess('');
                      if (students.length > 0) {
                        setScoreData((prev) => ({ ...prev, studentId: students[0].id }));
                      }
                    }}
                    icon={<Award className="w-3.5 h-3.5" />}
                  >
                    Enter / View Scores
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Assessment / Diagnostic"
          description="Diagnostic test, weekly quiz, or monthly exam."
          maxWidth="md"
        >
          <form onSubmit={handleCreateAssessment} className="space-y-3 pt-1">
            {createError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <Input
              label="Assessment Title *"
              value={createData.title}
              onChange={(e) => setCreateData({ ...createData, title: e.target.value })}
              placeholder="e.g. Class 4 Math Diagnostic - Fractions"
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Assessment Type
                </label>
                <select
                  value={createData.assessmentType}
                  onChange={(e) => setCreateData({ ...createData, assessmentType: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  <option value="WEEKLY_TEST">Weekly Test</option>
                  <option value="MONTHLY_TEST">Monthly Exam</option>
                  <option value="CHAPTER_ASSESSMENT">Chapter Diagnostic</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Grade Level
                </label>
                <select
                  value={createData.gradeLevel}
                  onChange={(e) => setCreateData({ ...createData, gradeLevel: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {GRADE_LEVELS.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Board
                </label>
                <select
                  value={createData.board}
                  onChange={(e) => setCreateData({ ...createData, board: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  <option value="CBSE">CBSE</option>
                  <option value="UP_BOARD">UP Board</option>
                </select>
              </div>

              <Input
                label="Subject"
                value={createData.subject}
                onChange={(e) => setCreateData({ ...createData, subject: e.target.value })}
                placeholder="Mathematics"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="Test Date *"
                type="date"
                value={createData.testDate}
                onChange={(e) => setCreateData({ ...createData, testDate: e.target.value })}
                required
              />
              <Input
                label="Max Marks"
                type="number"
                value={createData.maxMarks}
                onChange={(e) => setCreateData({ ...createData, maxMarks: e.target.value })}
              />
              <Input
                label="Passing Marks"
                type="number"
                value={createData.passingMarks}
                onChange={(e) => setCreateData({ ...createData, passingMarks: e.target.value })}
              />
            </div>

            <Input
              label="Topics Covered *"
              value={createData.topicsCovered}
              onChange={(e) => setCreateData({ ...createData, topicsCovered: e.target.value })}
              placeholder="e.g. Proper & improper fractions, like denominators addition"
              required
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={createSubmitting}>
                Create Test
              </Button>
            </div>
          </form>
        </Modal>

        {activeAssessment && (
          <Modal
            isOpen={!!activeAssessment}
            onClose={() => setActiveAssessment(null)}
            title={`Gradebook: ${activeAssessment.title}`}
            description={`Max Marks: ${activeAssessment.maxMarks} • Passing: ${activeAssessment.passingMarks}`}
            maxWidth="xl"
          >
            <div className="space-y-5 pt-1">
              {scoreSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{scoreSuccess}</span>
                </div>
              )}

              {scoreError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{scoreError}</span>
                </div>
              )}

              <form onSubmit={handleRecordScore} className="p-4 rounded-lg border border-stone-200 bg-stone-50/70 space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Record Student Result
                </h4>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-stone-700 mb-1.5">
                      Student *
                    </label>
                    <select
                      value={scoreData.studentId}
                      onChange={(e) => setScoreData({ ...scoreData, studentId: e.target.value })}
                      className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                      required
                    >
                      <option value="">-- Choose Student --</option>
                      {students.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.fullName} ({s.standardDisplay})
                        </option>
                      ))}
                    </select>
                  </div>

                  <Input
                    label={`Marks Obtained (Out of ${activeAssessment.maxMarks}) *`}
                    type="number"
                    step="0.5"
                    value={scoreData.marksObtained}
                    onChange={(e) => setScoreData({ ...scoreData, marksObtained: e.target.value })}
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <Input
                    label="Key Strengths"
                    value={scoreData.areasOfStrength}
                    onChange={(e) => setScoreData({ ...scoreData, areasOfStrength: e.target.value })}
                    placeholder="e.g. Fraction addition"
                  />

                  <Input
                    label="Areas for Remediation"
                    value={scoreData.areasForImprovement}
                    onChange={(e) =>
                      setScoreData({ ...scoreData, areasForImprovement: e.target.value })
                    }
                    placeholder="e.g. Word problems"
                  />
                </div>

                <div className="flex justify-end pt-1">
                  <Button type="submit" variant="primary" size="sm" isLoading={scoreSubmitting}>
                    Save Student Score
                  </Button>
                </div>
              </form>

              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Recorded Student Results ({activeAssessment.results?.length || 0})
                </h4>

                <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg overflow-hidden bg-white">
                  {activeAssessment.results?.length === 0 ? (
                    <p className="p-4 text-xs text-stone-400 italic text-center">
                      No scores recorded for this assessment yet.
                    </p>
                  ) : (
                    activeAssessment.results.map((res: any) => (
                      <div
                        key={res.id}
                        className="p-3 px-4 flex items-center justify-between text-xs hover:bg-stone-50/50"
                      >
                        <div>
                          <span className="font-medium text-stone-900">{res.student.fullName}</span>
                          <span className="text-stone-400 text-[11px] ml-2 font-mono">
                            Grade: {res.grade} ({res.percentage}%)
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-stone-800">
                            {res.marksObtained} / {activeAssessment.maxMarks} marks
                          </span>
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                              res.percentage >= 70
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                                : res.percentage >= 50
                                ? 'bg-amber-50 text-amber-800 border border-amber-200/70'
                                : 'bg-rose-50 text-rose-800 border border-rose-200/70'
                            }`}
                          >
                            {res.percentage}%
                          </span>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}
