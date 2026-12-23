import React, { useState, useEffect } from 'react';
import {
  FileCheck2,
  Plus,
  Search,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Modal } from '@/components/ui/Modal';
import { Input } from '@/components/ui/Input';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/Table';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function HomeworkPage() {
  const { user: currentUser } = useAuth();
  const [homeworks, setHomeworks] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assignSubmitting, setAssignSubmitting] = useState(false);
  const [assignError, setAssignError] = useState('');
  const [assignData, setAssignData] = useState({
    studentId: '',
    title: '',
    subject: 'Mathematics',
    description: '',
    dueDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
  });

  const [activeEvaluateHw, setActiveEvaluateHw] = useState<any>(null);
  const [evalSubmitting, setEvalSubmitting] = useState(false);
  const [evalError, setEvalError] = useState('');
  const [evalData, setEvalData] = useState({
    completionRating: 'FULLY_DONE',
    marksAwarded: '10',
    maxMarks: '10',
    evaluationFeedback: 'Well done! All borrowing steps executed cleanly.',
  });

  const loadHomeworks = async () => {
    setIsLoading(true);
    try {
      const url =
        statusFilter === 'ALL'
          ? '/api/homework'
          : `/api/homework?status=${statusFilter}`;
      const res = await apiFetch(url);
      const data = await res.json();
      if (res.ok) setHomeworks(data.homeworks || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadHomeworks();
    apiFetch('/api/students')
      .then((res) => res.json())
      .then((d) => {
        if (d.students) {
          setStudents(d.students);
          if (d.students.length > 0) {
            setAssignData((prev) => ({ ...prev, studentId: prev.studentId || d.students[0].id }));
          }
        }
      });
  }, [statusFilter]);

  const handleAssignHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    setAssignError('');
    setAssignSubmitting(true);
    try {
      const res = await apiFetch('/api/homework', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(assignData),
      });
      const data = await res.json();
      if (!res.ok) {
        setAssignError(data.error || 'Failed to assign homework');
        setAssignSubmitting(false);
        return;
      }
      setIsAssignModalOpen(false);
      setAssignSubmitting(false);
      loadHomeworks();
    } catch {
      setAssignError('Error saving homework');
      setAssignSubmitting(false);
    }
  };

  const handleEvaluateHomework = async (e: React.FormEvent) => {
    e.preventDefault();
    setEvalError('');
    setEvalSubmitting(true);
    try {
      const res = await apiFetch(`/api/homework/${activeEvaluateHw.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(evalData),
      });
      const data = await res.json();
      if (!res.ok) {
        setEvalError(data.error || 'Failed to evaluate homework');
        setEvalSubmitting(false);
        return;
      }
      setActiveEvaluateHw(null);
      setEvalSubmitting(false);
      loadHomeworks();
    } catch {
      setEvalError('Error submitting evaluation');
      setEvalSubmitting(false);
    }
  };

  const filteredHomeworks = homeworks.filter(
    (hw) =>
      hw.student.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hw.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      hw.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const pendingCount = homeworks.filter((h) => h.status === 'PENDING').length;
  const evaluatedCount = homeworks.filter((h) => h.status === 'EVALUATED').length;

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <FileCheck2 className="w-3 h-3 text-amber-700" />
                <span>Student Practice & Reinforcement</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Homework Management & Evaluation
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Track assigned practice tasks, evaluate submissions, provide constructive feedback, and award effort points.
              </p>
            </div>
            <Button
              variant="primary"
              size="md"
              onClick={() => setIsAssignModalOpen(true)}
              icon={<Plus className="w-4 h-4" />}
            >
              Assign Homework
            </Button>
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <span className="text-xs text-stone-500 block mb-1">Total Assignments</span>
              <span className="text-2xl font-semibold text-stone-900">{homeworks.length}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <span className="text-xs text-stone-500 block mb-1">Pending Evaluation</span>
              <span className="text-2xl font-semibold text-amber-700">{pendingCount}</span>
            </div>
            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <span className="text-xs text-stone-500 block mb-1">Evaluated & Credited</span>
              <span className="text-2xl font-semibold text-emerald-700">{evaluatedCount}</span>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search by student name or assignment title..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400"
            />
          </div>

          <div className="flex items-center gap-1.5 bg-stone-50/70 p-1.5 rounded-lg border border-stone-200/70">
            {['ALL', 'PENDING', 'EVALUATED'].map((st) => (
              <button
                key={st}
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1 text-xs font-medium rounded-md whitespace-nowrap transition-colors ${
                  statusFilter === st
                    ? 'bg-stone-900 text-white shadow-subtle'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                {st === 'ALL' ? 'All Tasks' : st === 'PENDING' ? `Pending (${pendingCount})` : 'Evaluated'}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : filteredHomeworks.length === 0 ? (
          <EmptyState
            icon={<FileCheck2 className="w-7 h-7 text-stone-400" />}
            title="No homework assignments found"
            description="No assignments match the selected status or search filter."
            actionLabel="Assign Homework"
            onAction={() => setIsAssignModalOpen(true)}
          />
        ) : (
          <div className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-stone-200 bg-stone-50/70">
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Student</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Assignment Details</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Subject & Tutor</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Due Date</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Status / Marks</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3 text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-stone-100">
                {filteredHomeworks.map((hw) => (
                  <TableRow key={hw.id} className="hover:bg-stone-50/60 transition-colors">
                    <TableCell className="py-3">
                      <span className="font-medium text-xs sm:text-sm text-stone-900 block">
                        {hw.student.fullName}
                      </span>
                      <span className="text-[11px] text-stone-500 font-mono">
                        {hw.student.standardDisplay} • {hw.student.board}
                      </span>
                    </TableCell>

                    <TableCell className="py-3">
                      <span className="font-medium text-xs text-stone-900 block">{hw.title}</span>
                      <p className="text-xs text-stone-500 line-clamp-1">{hw.description}</p>
                    </TableCell>

                    <TableCell className="py-3">
                      <span className="text-xs font-medium text-stone-800 block">{hw.subject}</span>
                      <span className="text-[11px] text-stone-400">
                        By: {hw.assignedByUser?.fullName || 'Volunteer'}
                      </span>
                    </TableCell>

                    <TableCell className="py-3">
                      <span className="text-xs font-mono text-stone-700">
                        {new Date(hw.dueDate).toLocaleDateString()}
                      </span>
                    </TableCell>

                    <TableCell className="py-3">
                      <div className="space-y-0.5">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded text-[11px] font-semibold ${
                            hw.status === 'EVALUATED'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                              : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                          }`}
                        >
                          {hw.status}
                        </span>
                        {hw.completionRating && (
                          <span className="text-[11px] text-emerald-800 font-medium block">
                            {hw.completionRating.replace('_', ' ')}
                            {hw.marksAwarded !== null && ` (${hw.marksAwarded}/${hw.maxMarks} marks)`}
                          </span>
                        )}
                      </div>
                    </TableCell>

                    <TableCell className="py-3 text-right">
                      {hw.status === 'PENDING' ? (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setActiveEvaluateHw(hw);
                            setEvalError('');
                          }}
                          className="text-xs"
                          icon={<FileCheck2 className="w-3.5 h-3.5" />}
                        >
                          Evaluate
                        </Button>
                      ) : (
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setActiveEvaluateHw(hw);
                            setEvalError('');
                            setEvalData({
                              completionRating: hw.completionRating || 'FULLY_DONE',
                              marksAwarded: hw.marksAwarded ? String(hw.marksAwarded) : '10',
                              maxMarks: hw.maxMarks ? String(hw.maxMarks) : '10',
                              evaluationFeedback: hw.evaluationFeedback || '',
                            });
                          }}
                          className="text-xs"
                        >
                          Review Grade
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}

        <Modal
          isOpen={isAssignModalOpen}
          onClose={() => setIsAssignModalOpen(false)}
          title="Assign Homework Task"
          description="Link a practice assignment to a student."
          maxWidth="md"
        >
          <form onSubmit={handleAssignHomework} className="space-y-3 pt-1">
            {assignError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{assignError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Select Student *
              </label>
              <select
                value={assignData.studentId}
                onChange={(e) => setAssignData({ ...assignData, studentId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                required
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.standardDisplay} • {s.board})
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Assignment Title *"
              value={assignData.title}
              onChange={(e) => setAssignData({ ...assignData, title: e.target.value })}
              placeholder="e.g. Exercise 3.2 (Q1-5) Borrowing Subtraction"
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Subject"
                value={assignData.subject}
                onChange={(e) => setAssignData({ ...assignData, subject: e.target.value })}
                placeholder="Mathematics"
              />

              <Input
                label="Due Date *"
                type="date"
                value={assignData.dueDate}
                onChange={(e) => setAssignData({ ...assignData, dueDate: e.target.value })}
                required
              />
            </div>

            <Input
              label="Task Instructions / Questions *"
              value={assignData.description}
              onChange={(e) => setAssignData({ ...assignData, description: e.target.value })}
              placeholder="Solve questions 1 through 5 in notebook. Draw place-value columns."
              required
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsAssignModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={assignSubmitting}>
                Confirm & Assign
              </Button>
            </div>
          </form>
        </Modal>

        {activeEvaluateHw && (
          <Modal
            isOpen={!!activeEvaluateHw}
            onClose={() => setActiveEvaluateHw(null)}
            title={`Evaluate Homework: ${activeEvaluateHw.title}`}
            description={`Student: ${activeEvaluateHw.student.fullName} (${activeEvaluateHw.student.standardDisplay})`}
            maxWidth="md"
          >
            <form onSubmit={handleEvaluateHomework} className="space-y-4 pt-1">
              {evalError && (
                <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{evalError}</span>
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Completion Rating *
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'FULLY_DONE', label: 'Fully Done (+15 pts)', color: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
                    { id: 'PARTIALLY_DONE', label: 'Partially Done (+8 pts)', color: 'border-amber-300 bg-amber-50 text-amber-800' },
                    { id: 'NOT_DONE', label: 'Not Done (0 pts)', color: 'border-rose-300 bg-rose-50 text-rose-800' },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setEvalData({ ...evalData, completionRating: opt.id })}
                      className={`p-2 rounded-lg text-xs font-semibold border transition-all text-center ${
                        evalData.completionRating === opt.id
                          ? `${opt.color} ring-2 ring-stone-800`
                          : 'border-stone-200 bg-white text-stone-600 hover:bg-stone-50'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <Input
                  label="Marks Awarded"
                  type="number"
                  value={evalData.marksAwarded}
                  onChange={(e) => setEvalData({ ...evalData, marksAwarded: e.target.value })}
                  placeholder="10"
                />
                <Input
                  label="Out of (Max Marks)"
                  type="number"
                  value={evalData.maxMarks}
                  onChange={(e) => setEvalData({ ...evalData, maxMarks: e.target.value })}
                  placeholder="10"
                />
              </div>

              <Input
                label="Constructive Volunteer Feedback"
                value={evalData.evaluationFeedback}
                onChange={(e) => setEvalData({ ...evalData, evaluationFeedback: e.target.value })}
                placeholder="e.g. Great progress! Remember to align place values when borrowing across zero."
              />

              <div className="p-3 bg-stone-50 border border-stone-200/80 rounded-lg text-xs text-stone-700 flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-amber-600 shrink-0" />
                <span>Automatically credits effort points to the student's motivation profile.</span>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <Button type="button" variant="outline" size="sm" onClick={() => setActiveEvaluateHw(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={evalSubmitting}>
                  Save Grade & Feedback
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}
