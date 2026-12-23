import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Search,
  Plus,
  GraduationCap,
  Sparkles,
  LayoutGrid,
  List,
  X,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Card, CardContent } from '@/components/ui/Card';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/Table';
import { EmptyState } from '@/components/ui/EmptyState';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function StudentsPage() {
  const { user: currentUser } = useAuth();
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('ALL');
  const [selectedBoard, setSelectedBoard] = useState('ALL');
  const [selectedStatus, setSelectedStatus] = useState('ACTIVE');
  const [viewMode, setViewMode] = useState<'table' | 'cards'>('table');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    registrationNumber: '',
    gradeLevel: 'CLASS_1',
    board: 'CBSE',
    schoolName: '',
    mediumOfInstruction: 'HINDI',
    guardianName: '',
    guardianPhone: '',
    guardianRelation: 'Parent',
    address: '',
    academicLevel: 'AT_GRADE',
    preferredSubjects: ['Mathematics'],
    preferredTeachingStyle: 'Visual & Practice-heavy',
    languagePreference: 'Hindi',
    learningDifficultyNotes: '',
    specialNotes: '',
  });

  const loadStudents = async () => {
    setIsLoading(true);
    try {
      const params = new URLSearchParams();
      if (searchQuery) params.append('q', searchQuery);
      if (selectedGrade !== 'ALL') params.append('gradeLevel', selectedGrade);
      if (selectedBoard !== 'ALL') params.append('board', selectedBoard);
      if (selectedStatus !== 'ALL') params.append('status', selectedStatus);

      const res = await apiFetch(`/api/students?${params.toString()}`);
      const data = await res.json();
      if (res.ok) {
        setStudents(data.students || []);
      }
    } catch (err) {
      console.error('Failed to load students:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      loadStudents();
    }, 250);
    return () => clearTimeout(timer);
  }, [searchQuery, selectedGrade, selectedBoard, selectedStatus]);

  const handleRegisterStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setModalSubmitting(true);

    const payload = {
      ...formData,
      registrationNumber:
        formData.registrationNumber.trim() ||
        `HUHC-${new Date().getFullYear()}-${Math.floor(1000 + Math.random() * 9000)}`,
    };

    try {
      const res = await apiFetch('/api/students', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        setFormError(data.error || 'Failed to register student');
        setModalSubmitting(false);
        return;
      }

      setFormSuccess(`Student ${data.student.fullName} successfully registered!`);
      setModalSubmitting(false);
      setIsModalOpen(false);
      setFormData({
        fullName: '',
        registrationNumber: '',
        gradeLevel: 'CLASS_1',
        board: 'CBSE',
        schoolName: '',
        mediumOfInstruction: 'HINDI',
        guardianName: '',
        guardianPhone: '',
        guardianRelation: 'Parent',
        address: '',
        academicLevel: 'AT_GRADE',
        preferredSubjects: ['Mathematics'],
        preferredTeachingStyle: 'Visual & Practice-heavy',
        languagePreference: 'Hindi',
        learningDifficultyNotes: '',
        specialNotes: '',
      });
      loadStudents();
    } catch {
      setFormError('Server error submitting student registration.');
      setModalSubmitting(false);
    }
  };

  const isFiltered =
    searchQuery !== '' || selectedGrade !== 'ALL' || selectedBoard !== 'ALL' || selectedStatus !== 'ACTIVE';

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-4 border-b border-stone-200/80">
          <div>
            <div className="flex items-center gap-2 mb-1.5 text-xs text-stone-500">
              <span>Roster & Academic Tracking</span>
              <span>•</span>
              <span>Nursery through Class 10</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900 tracking-tight">
              Student Directory
            </h1>
            <p className="text-xs sm:text-sm text-stone-600 mt-1 max-w-2xl leading-relaxed">
              Centralized academic records for all enrolled students across CBSE and UP Board curricula, tracking individual teaching continuity handovers and homework status.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsModalOpen(true)}
              icon={<Plus className="w-3.5 h-3.5" />}
            >
              Register New Student
            </Button>
          </div>
        </div>

        {formSuccess && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800">
            {formSuccess}
          </div>
        )}

        <div className="p-3 bg-white rounded-xl border border-stone-200/80 shadow-subtle flex flex-col md:flex-row items-center justify-between gap-3">
          <div className="w-full md:w-80">
            <Input
              placeholder="Search by student name or registration ID..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              icon={<Search className="w-4 h-4 text-stone-400" />}
            />
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            <div className="w-36">
              <select
                value={selectedGrade}
                onChange={(e) => setSelectedGrade(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
              >
                <option value="ALL">All Grades</option>
                <optgroup label="Foundational Stage">
                  <option value="NURSERY">Nursery</option>
                  <option value="LKG">LKG</option>
                  <option value="UKG">UKG</option>
                </optgroup>
                <optgroup label="Primary Stage (1–5)">
                  <option value="CLASS_1">Class 1</option>
                  <option value="CLASS_2">Class 2</option>
                  <option value="CLASS_3">Class 3</option>
                  <option value="CLASS_4">Class 4</option>
                  <option value="CLASS_5">Class 5</option>
                </optgroup>
                <optgroup label="Middle & Secondary (6–10)">
                  <option value="CLASS_6">Class 6</option>
                  <option value="CLASS_7">Class 7</option>
                  <option value="CLASS_8">Class 8</option>
                  <option value="CLASS_9">Class 9</option>
                  <option value="CLASS_10">Class 10</option>
                </optgroup>
              </select>
            </div>

            <div className="w-28">
              <select
                value={selectedBoard}
                onChange={(e) => setSelectedBoard(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
              >
                <option value="ALL">All Boards</option>
                <option value="CBSE">CBSE</option>
                <option value="UP_BOARD">UP Board</option>
              </select>
            </div>

            <div className="w-28">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full px-2.5 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
              >
                <option value="ACTIVE">Active</option>
                <option value="ARCHIVED">Archived</option>
                <option value="ALL">All Status</option>
              </select>
            </div>

            {isFiltered && (
              <button
                onClick={() => {
                  setSearchQuery('');
                  setSelectedGrade('ALL');
                  setSelectedBoard('ALL');
                  setSelectedStatus('ACTIVE');
                }}
                className="p-1.5 text-xs text-stone-500 hover:text-slate-900 flex items-center gap-1"
              >
                <X className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <div className="hidden sm:flex items-center gap-0.5 bg-stone-100 p-0.5 rounded-lg ml-auto">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'table' ? 'bg-white shadow-subtle text-slate-900' : 'text-stone-400 hover:text-slate-800'
                }`}
                title="Table View"
              >
                <List className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('cards')}
                className={`p-1.5 rounded-md transition-colors ${
                  viewMode === 'cards' ? 'bg-white shadow-subtle text-slate-900' : 'text-stone-400 hover:text-slate-800'
                }`}
                title="Cards View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2.5">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
        ) : students.length === 0 ? (
          <EmptyState
            icon={<GraduationCap className="w-6 h-6 text-stone-400" />}
            title="No student records found"
            description="No students match your active search or filter criteria. Try clearing the filters or register a new student."
            actionLabel="Clear Filters"
            onAction={() => {
              setSearchQuery('');
              setSelectedGrade('ALL');
              setSelectedBoard('ALL');
              setSelectedStatus('ACTIVE');
            }}
          />
        ) : viewMode === 'table' ? (
          <div className="bg-white rounded-xl border border-stone-200/80 shadow-subtle overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name & ID</TableHead>
                  <TableHead>Grade & Curriculum</TableHead>
                  <TableHead>Medium & School</TableHead>
                  <TableHead>Guardian Contact</TableHead>
                  <TableHead>Latest Continuity Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {students.map((student) => {
                  const lastHandover = student.handovers?.[0];
                  return (
                    <TableRow key={student.id}>
                      <TableCell>
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-navy-900 text-white font-semibold text-xs flex items-center justify-center shrink-0">
                            {student.fullName.charAt(0)}
                          </div>
                          <div>
                            <Link
                              to={`/students/${student.id}`}
                              className="font-semibold text-slate-900 hover:text-indigo-700 text-xs sm:text-sm block leading-tight"
                            >
                              {student.fullName}
                            </Link>
                            <span className="text-[10px] font-mono text-stone-400">
                              {student.registrationNumber}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <Badge variant="neutral" size="sm">
                            {student.standardDisplay}
                          </Badge>
                          <span className="text-[11px] text-stone-500 font-medium">
                            {student.board === 'CBSE' ? 'CBSE' : 'UP Board'}
                          </span>
                        </div>
                      </TableCell>

                      <TableCell>
                        <p className="text-xs text-slate-800 font-medium truncate max-w-[160px]">
                          {student.schoolName || 'Local Public School'}
                        </p>
                        <span className="text-[10px] text-stone-400 capitalize">
                          {student.mediumOfInstruction.toLowerCase()} medium
                        </span>
                      </TableCell>

                      <TableCell>
                        <p className="text-xs text-slate-800 font-medium">
                          {student.guardianName} ({student.guardianRelation})
                        </p>
                        <span className="text-[11px] text-stone-500 font-mono">
                          {student.guardianPhone}
                        </span>
                      </TableCell>

                      <TableCell>
                        {lastHandover ? (
                          <div className="space-y-0.5">
                            <Badge
                              variant={
                                lastHandover.recordedUnderstanding === 'STRUGGLING'
                                  ? 'struggling'
                                  : lastHandover.recordedUnderstanding === 'DEVELOPING'
                                  ? 'developing'
                                  : 'mastered'
                              }
                              size="sm"
                            >
                              {lastHandover.recordedUnderstanding}
                            </Badge>
                            <p className="text-[10px] text-stone-500 truncate max-w-[180px]">
                              {lastHandover.lastTaughtTopic}
                            </p>
                          </div>
                        ) : (
                          <span className="text-xs text-stone-400 italic">No sessions yet</span>
                        )}
                      </TableCell>

                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link to={`/sessions/what-to-teach?studentId=${student.id}`}>
                            <Button
                              variant="outline"
                              size="xs"
                              className="border-amber-200 bg-amber-50/60 text-amber-900 hover:bg-amber-100 font-medium"
                            >
                              <Sparkles className="w-3 h-3 mr-1 text-amber-600" />
                              Teach
                            </Button>
                          </Link>
                          <Link to={`/students/${student.id}`}>
                            <Button variant="ghost" size="xs">
                              Profile →
                            </Button>
                          </Link>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {students.map((student) => {
              const lastHandover = student.handovers?.[0];
              return (
                <Card key={student.id} className="hover:border-stone-300 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-navy-900 text-white font-semibold text-xs flex items-center justify-center shrink-0">
                          {student.fullName.charAt(0)}
                        </div>
                        <div>
                          <Link
                            to={`/students/${student.id}`}
                            className="font-semibold text-slate-900 hover:text-indigo-700 text-sm block leading-tight"
                          >
                            {student.fullName}
                          </Link>
                          <span className="text-[10px] font-mono text-stone-400">
                            {student.registrationNumber}
                          </span>
                        </div>
                      </div>

                      <Badge variant="neutral" size="sm">
                        {student.standardDisplay}
                      </Badge>
                    </div>

                    <div className="text-xs text-stone-600 space-y-1 pt-1 border-t border-stone-100">
                      <div className="flex justify-between">
                        <span className="text-stone-400">Board / Medium:</span>
                        <span className="font-medium text-slate-800">
                          {student.board} · {student.mediumOfInstruction}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-stone-400">Guardian:</span>
                        <span className="font-medium text-slate-800">
                          {student.guardianName} ({student.guardianPhone})
                        </span>
                      </div>
                    </div>

                    {lastHandover && (
                      <div className="p-2.5 bg-stone-50 rounded-lg text-xs space-y-1 border border-stone-100">
                        <div className="flex items-center justify-between">
                          <span className="text-stone-400 text-[10px] uppercase font-semibold">
                            Continuity Status
                          </span>
                          <Badge
                            variant={
                              lastHandover.recordedUnderstanding === 'STRUGGLING'
                                ? 'struggling'
                                : lastHandover.recordedUnderstanding === 'DEVELOPING'
                                ? 'developing'
                                : 'mastered'
                            }
                            size="sm"
                          >
                            {lastHandover.recordedUnderstanding}
                          </Badge>
                        </div>
                        <p className="text-stone-700 font-medium truncate">
                          {lastHandover.lastTaughtTopic}
                        </p>
                      </div>
                    )}

                    <div className="pt-2 flex items-center justify-between">
                      <Link to={`/sessions/what-to-teach?studentId=${student.id}`}>
                        <Button
                          variant="outline"
                          size="xs"
                          className="border-amber-200 bg-amber-50/60 text-amber-900 font-medium"
                        >
                          <Sparkles className="w-3 h-3 mr-1 text-amber-600" />
                          Teach Today
                        </Button>
                      </Link>
                      <Link to={`/students/${student.id}`}>
                        <Button variant="ghost" size="xs">
                          Full Profile →
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Register New Student"
          description="Enter official registration details for Nursery to Class 10."
          maxWidth="xl"
        >
          <form onSubmit={handleRegisterStudent} className="space-y-4 text-xs">
            {formError && (
              <div className="p-3 bg-rose-50 border border-rose-200 text-rose-800 rounded-lg font-medium">
                {formError}
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Student Full Name *"
                required
                placeholder="e.g. Rahul Kumar"
                value={formData.fullName}
                onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              />
              <Input
                label="Registration Number (Auto-assigned if empty)"
                placeholder="e.g. HUHC-2026-0042"
                value={formData.registrationNumber}
                onChange={(e) => setFormData({ ...formData, registrationNumber: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Grade Level *</label>
                <select
                  value={formData.gradeLevel}
                  onChange={(e) => setFormData({ ...formData, gradeLevel: e.target.value })}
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
                <label className="block text-xs font-medium text-slate-700 mb-1">Education Board *</label>
                <select
                  value={formData.board}
                  onChange={(e) => setFormData({ ...formData, board: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
                >
                  <option value="CBSE">CBSE Board</option>
                  <option value="UP_BOARD">UP Board (State)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">Medium *</label>
                <select
                  value={formData.mediumOfInstruction}
                  onChange={(e) => setFormData({ ...formData, mediumOfInstruction: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-800 font-medium focus:outline-none focus:ring-2 focus:ring-slate-800/10"
                >
                  <option value="HINDI">Hindi Medium</option>
                  <option value="ENGLISH">English Medium</option>
                  <option value="BILINGUAL">Bilingual</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="School Name"
                placeholder="e.g. Government Primary School, Sector 4"
                value={formData.schoolName}
                onChange={(e) => setFormData({ ...formData, schoolName: e.target.value })}
              />
              <Input
                label="Guardian Phone *"
                required
                placeholder="e.g. +91 98765 43210"
                value={formData.guardianPhone}
                onChange={(e) => setFormData({ ...formData, guardianPhone: e.target.value })}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Guardian Name *"
                required
                placeholder="e.g. Suresh Kumar"
                value={formData.guardianName}
                onChange={(e) => setFormData({ ...formData, guardianName: e.target.value })}
              />
              <Input
                label="Guardian Relation"
                placeholder="e.g. Father, Mother, Uncle"
                value={formData.guardianRelation}
                onChange={(e) => setFormData({ ...formData, guardianRelation: e.target.value })}
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Learning Difficulties / Initial Observations
              </label>
              <textarea
                rows={2}
                placeholder="e.g. Needs extra support with 2-digit subtraction borrowing..."
                value={formData.learningDifficultyNotes}
                onChange={(e) => setFormData({ ...formData, learningDifficultyNotes: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-200 rounded-lg text-slate-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-slate-800/10"
              />
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-stone-100">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={modalSubmitting}>
                Complete Registration
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
