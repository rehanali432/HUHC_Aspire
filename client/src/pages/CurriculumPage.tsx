import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  BookOpen,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { GRADE_LEVELS, BOARDS } from '@/types';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function CurriculumPage() {
  const { user: currentUser } = useAuth();
  const [selectedBoard, setSelectedBoard] = useState('CBSE');
  const [selectedGrade, setSelectedGrade] = useState('CLASS_4');
  const [subjects, setSubjects] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [isLoadingCurriculum, setIsLoadingCurriculum] = useState(true);

  const [activeTopicForAi, setActiveTopicForAi] = useState<any>(null);
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [generatedPlan, setGeneratedPlan] = useState<any>(null);
  const [aiError, setAiError] = useState('');
  const [isPlanApproved, setIsPlanApproved] = useState(false);

  useEffect(() => {
    apiFetch('/api/students')
      .then((res) => res.json())
      .then((d) => {
        if (d.students && d.students.length > 0) {
          setStudents(d.students);
          setSelectedStudentId(d.students[0].id);
        }
      });
  }, []);

  const loadCurriculum = async () => {
    setIsLoadingCurriculum(true);
    try {
      const res = await apiFetch(`/api/curriculum?board=${selectedBoard}&gradeLevel=${selectedGrade}`);
      const data = await res.json();
      if (res.ok) {
        setSubjects(data.subjects || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoadingCurriculum(false);
    }
  };

  useEffect(() => {
    loadCurriculum();
  }, [selectedBoard, selectedGrade]);

  const handleOpenAiPlanner = async (topic: any) => {
    setActiveTopicForAi(topic);
    setGeneratedPlan(null);
    setAiError('');
    setIsPlanApproved(false);
    setIsGeneratingAi(true);

    try {
      const res = await apiFetch('/api/ai/lesson-plan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          studentId: selectedStudentId,
          topicId: topic.id,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setAiError(data.error || 'Failed to generate plan');
        setIsGeneratingAi(false);
        return;
      }

      setGeneratedPlan(data.lessonPlan);
    } catch {
      setAiError('Error communicating with AI service');
    } finally {
      setIsGeneratingAi(false);
    }
  };

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <BookOpen className="w-3 h-3 text-amber-700" />
                <span>Dual-Board Syllabus & Lesson Engine</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Curriculum Hierarchy & Lesson Planner
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Structured chapters, learning objectives, and calibrated 30-minute lesson plans grounded in real student records.
              </p>
            </div>

            {students.length > 0 && (
              <div className="bg-stone-50 p-2.5 px-3 rounded-lg border border-stone-200/80 flex items-center gap-2.5 shrink-0">
                <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">
                  Context Student:
                </span>
                <select
                  value={selectedStudentId}
                  onChange={(e) => setSelectedStudentId(e.target.value)}
                  className="px-2.5 py-1 text-xs bg-white border border-stone-300 rounded-md text-stone-900 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {students.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.fullName} ({s.standardDisplay})
                    </option>
                  ))}
                </select>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-stone-200/80 rounded-lg p-4 shadow-sm flex flex-col sm:flex-row items-center gap-4">
          <div className="w-full sm:w-48">
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Educational Board
            </label>
            <select
              value={selectedBoard}
              onChange={(e) => setSelectedBoard(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-800 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              {BOARDS.map((b) => (
                <option key={b.id} value={b.id}>
                  {b.label}
                </option>
              ))}
            </select>
          </div>

          <div className="w-full sm:w-64">
            <label className="block text-xs font-medium text-stone-600 mb-1">
              Grade Level (Foundational to Secondary)
            </label>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-md text-stone-800 font-medium focus:outline-none focus:ring-2 focus:ring-stone-400"
            >
              {GRADE_LEVELS.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {isLoadingCurriculum ? (
          <div className="space-y-4">
            <Skeleton className="h-28 w-full" />
            <Skeleton className="h-44 w-full" />
          </div>
        ) : subjects.length === 0 ? (
          <div className="p-8 text-center bg-white border border-stone-200/80 rounded-lg text-xs text-stone-500">
            No syllabus loaded for {selectedBoard} {selectedGrade}. Select Class 4 or Nursery to view seeded units.
          </div>
        ) : (
          <div className="space-y-6">
            {subjects.map((subj) => (
              <div key={subj.id} className="space-y-3">
                <div className="flex items-center gap-2">
                  <BookOpen className="w-4 h-4 text-stone-700" />
                  <h2 className="text-base font-semibold text-stone-900">{subj.name}</h2>
                  <span className="text-[11px] px-2 py-0.5 rounded bg-stone-100 text-stone-600 border border-stone-200">
                    {subj.chapters.length} Chapters
                  </span>
                </div>

                <div className="grid grid-cols-1 gap-4">
                  {subj.chapters.map((chap: any) => (
                    <div
                      key={chap.id}
                      className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden"
                    >
                      <div className="bg-stone-50/70 border-b border-stone-200/70 p-4">
                        <h3 className="text-sm font-semibold text-stone-900">
                          Chapter {chap.chapterNumber}: {chap.title}
                        </h3>
                      </div>

                      <div className="divide-y divide-stone-100 p-4">
                        {chap.topics.map((top: any) => (
                          <div
                            key={top.id}
                            className="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs"
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-stone-900 text-xs">
                                  Topic {top.topicNumber}: {top.title}
                                </span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                                    top.difficultyTier === 1
                                      ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                                      : top.difficultyTier === 2
                                      ? 'bg-amber-50 text-amber-800 border border-amber-200/70'
                                      : 'bg-rose-50 text-rose-800 border border-rose-200/70'
                                  }`}
                                >
                                  Tier {top.difficultyTier}
                                </span>
                              </div>
                              <p className="text-stone-500 leading-relaxed">{top.learningObjectives}</p>
                            </div>

                            <Button
                              variant="primary"
                              size="sm"
                              onClick={() => handleOpenAiPlanner(top)}
                              className="shrink-0 text-xs"
                              icon={<Sparkles className="w-3.5 h-3.5" />}
                            >
                              Plan 30-Min Lesson
                            </Button>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}

        {activeTopicForAi && (
          <Modal
            isOpen={!!activeTopicForAi}
            onClose={() => setActiveTopicForAi(null)}
            title={`Lesson Plan: ${activeTopicForAi.title}`}
            description="Personalized 30-minute structured guide, focus phases, and practice questions"
            maxWidth="2xl"
          >
            <div className="space-y-5 pt-1">
              {isGeneratingAi ? (
                <div className="p-8 text-center space-y-3">
                  <Sparkles className="w-7 h-7 text-stone-600 animate-spin mx-auto" />
                  <p className="text-xs font-medium text-stone-700">
                    Analyzing student learning records & synthesizing pedagogical lesson plan...
                  </p>
                </div>
              ) : aiError ? (
                <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{aiError}</span>
                </div>
              ) : generatedPlan ? (
                <div className="space-y-4 text-xs">
                  <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200 space-y-1">
                    <span className="font-semibold text-[11px] uppercase tracking-wider text-stone-600 block">
                      Pedagogical Context & Grounding
                    </span>
                    <p className="text-stone-700 leading-relaxed">{generatedPlan.pedagogicalNote}</p>
                  </div>

                  <div className="space-y-2">
                    <h4 className="font-semibold uppercase tracking-wider text-stone-700">
                      30-Minute Structured Lesson Plan
                    </h4>
                    <div className="space-y-2">
                      {generatedPlan.timeline30Min?.map((phase: any, idx: number) => (
                        <div
                          key={idx}
                          className="p-3 rounded-lg border border-stone-200 bg-white flex items-start gap-3"
                        >
                          <span className="px-2 py-0.5 rounded text-[11px] font-mono font-medium bg-stone-100 text-stone-800 shrink-0 mt-0.5">
                            {phase.durationMinutes} min
                          </span>
                          <div className="space-y-0.5">
                            <span className="font-semibold text-stone-900 block">{phase.phase}</span>
                            <p className="text-stone-700">{phase.activity}</p>
                            <p className="text-stone-400 italic text-[11px]">
                              Guidance: {phase.instructionsForVolunteer}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-2 pt-2 border-t border-stone-200">
                    <h4 className="font-semibold uppercase tracking-wider text-stone-700">
                      Calibrated Practice Questions ({generatedPlan.practiceQuestions?.length || 0})
                    </h4>
                    <div className="space-y-2">
                      {generatedPlan.practiceQuestions?.map((q: any) => (
                        <div
                          key={q.questionNumber}
                          className="p-3 rounded-lg border border-stone-200 bg-stone-50/50 space-y-1"
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium text-stone-900">
                              Question {q.questionNumber}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded font-medium bg-stone-200/80 text-stone-800">
                              {q.difficulty}
                            </span>
                          </div>
                          <p className="font-medium text-stone-800">{q.questionText}</p>
                          <p className="text-stone-500 text-[11px]">
                            <strong>Hint:</strong> {q.hintForStudent}
                          </p>
                          <p className="text-emerald-800 font-medium text-[11px]">
                            <strong>Answer:</strong> {q.answerKey}
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {generatedPlan.homeworkSuggestion && (
                    <div className="p-3 rounded-lg border border-amber-200/80 bg-amber-50/40 space-y-1">
                      <span className="font-medium text-amber-950 block">
                        Suggested Homework: {generatedPlan.homeworkSuggestion.title}
                      </span>
                      <p className="text-amber-900">{generatedPlan.homeworkSuggestion.description}</p>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-3 border-t border-stone-200">
                    <span className="text-[11px] text-stone-400">
                      Volunteers review and approve all pedagogical recommendations.
                    </span>

                    <Button
                      variant={isPlanApproved ? 'primary' : 'outline'}
                      size="md"
                      onClick={() => setIsPlanApproved(true)}
                      icon={<CheckCircle2 className="w-4 h-4" />}
                    >
                      {isPlanApproved ? 'Lesson Plan Approved ✓' : 'Approve & Use in Session'}
                    </Button>
                  </div>
                </div>
              ) : null}
            </div>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}
