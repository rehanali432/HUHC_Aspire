import React, { useState, useEffect } from 'react';
import {
  Search,
  Plus,
  UserCheck,
  Clock,
  AlertCircle,
  CheckCircle2,
  Mail,
  GraduationCap,
  Users,
  Sparkles,
  ShieldAlert,
  SlidersHorizontal,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from '@/components/ui/Table';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

export default function VolunteersPage() {
  const { user: currentUser } = useAuth();
  const [volunteers, setVolunteers] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState('ALL');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalSubmitting, setModalSubmitting] = useState(false);
  const [formError, setFormError] = useState('');
  const [formSuccess, setFormSuccess] = useState('');

  const [formData, setFormData] = useState({
    fullName: '',
    email: '',
    phone: '',
    password: 'password123',
    collegeRollNumber: '',
    department: 'Computer Science',
    academicYear: '2nd Year',
    teachingSubjects: ['Mathematics'],
    preferredClasses: ['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4'],
    maxHoursPerWeek: 6,
    bio: '',
  });

  const loadVolunteers = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch(`/api/volunteers?q=${encodeURIComponent(searchQuery)}`);
      const data = await res.json();
      if (res.ok) {
        setVolunteers(data.volunteers || []);
      }
    } catch (err) {
      console.error('Error fetching volunteers:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadVolunteers();
  }, [searchQuery]);

  const handleRegisterVolunteer = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setFormSuccess('');
    setModalSubmitting(true);

    try {
      const res = await apiFetch('/api/volunteers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      const data = await res.json();
      if (!res.ok) {
        setFormError(data.error || 'Failed to add volunteer');
        setModalSubmitting(false);
        return;
      }

      setFormSuccess('Volunteer successfully registered!');
      setTimeout(() => {
        setIsModalOpen(false);
        setFormSuccess('');
        setModalSubmitting(false);
        loadVolunteers();
      }, 900);
    } catch {
      setFormError('Failed to save volunteer record');
      setModalSubmitting(false);
    }
  };

  const departments = Array.from(
    new Set(volunteers.map((v) => v.volunteerProfile?.department).filter(Boolean))
  ) as string[];

  const filteredVolunteers = volunteers.filter((vol) => {
    if (selectedDeptFilter !== 'ALL' && vol.volunteerProfile?.department !== selectedDeptFilter) {
      return false;
    }
    return true;
  });

  const totalVolunteers = volunteers.length;
  const totalAllocatedHours = volunteers.reduce(
    (sum, v) => sum + (v.volunteerProfile?.currentWorkloadHours || 0),
    0
  );
  const totalCapacityHours = volunteers.reduce(
    (sum, v) => sum + (v.volunteerProfile?.maxHoursPerWeek || 6),
    0
  );
  const capacityUtilization =
    totalCapacityHours > 0 ? Math.round((totalAllocatedHours / totalCapacityHours) * 100) : 0;
  const overbookedCount = volunteers.filter((v) => {
    const w = v.volunteerProfile?.currentWorkloadHours || 0;
    const m = v.volunteerProfile?.maxHoursPerWeek || 6;
    return w >= m;
  }).length;

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <GraduationCap className="w-3 h-3 text-amber-700" />
                <span>Academic Tutoring Corps</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Volunteer Tutors & Workload
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Manage university tutor competencies, weekly teaching hours, and cohort assignments.
              </p>
            </div>

            {currentUser?.role === 'CLUB_HEAD' && (
              <Button
                variant="primary"
                size="md"
                onClick={() => {
                  setFormData({
                    fullName: '',
                    email: '',
                    phone: '',
                    password: 'password123',
                    collegeRollNumber: `HU${new Date().getFullYear()}-GEN-${Math.floor(100 + Math.random() * 900)}`,
                    department: 'Computer Science',
                    academicYear: '2nd Year',
                    teachingSubjects: ['Mathematics'],
                    preferredClasses: ['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4'],
                    maxHoursPerWeek: 6,
                    bio: '',
                  });
                  setFormError('');
                  setFormSuccess('');
                  setIsModalOpen(true);
                }}
                icon={<Plus className="w-4 h-4" />}
              >
                Register Volunteer
              </Button>
            )}
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Active Tutors</span>
                <Users className="w-3.5 h-3.5 text-stone-400" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">{totalVolunteers}</div>
              <div className="text-[11px] text-stone-500 mt-0.5">Across all departments</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Weekly Allocated Hours</span>
                <Clock className="w-3.5 h-3.5 text-stone-400" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">
                {totalAllocatedHours}{' '}
                <span className="text-xs font-normal text-stone-500">/ {totalCapacityHours} hrs</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">Combined tutor commitment</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Capacity Utilization</span>
                <Sparkles className="w-3.5 h-3.5 text-stone-400" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">{capacityUtilization}%</div>
              <div className="text-[11px] text-stone-500 mt-0.5">Optimal between 60–80%</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Full / Overload</span>
                <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">
                {overbookedCount}{' '}
                <span className="text-xs font-normal text-stone-500">tutors</span>
              </div>
              <div className="text-[11px] text-stone-500 mt-0.5">At or above max limit</div>
            </div>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              placeholder="Search volunteer by name or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-900 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-stone-400 focus:border-stone-400"
            />
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
            <span className="text-xs text-stone-500 font-medium whitespace-nowrap flex items-center gap-1">
              <SlidersHorizontal className="w-3 h-3 text-stone-400" /> Dept:
            </span>
            <button
              onClick={() => setSelectedDeptFilter('ALL')}
              className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
                selectedDeptFilter === 'ALL'
                  ? 'bg-stone-900 text-white'
                  : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
              }`}
            >
              All
            </button>
            {departments.map((dept) => (
              <button
                key={dept}
                onClick={() => setSelectedDeptFilter(dept)}
                className={`px-2.5 py-1 text-xs rounded-md font-medium transition-colors whitespace-nowrap ${
                  selectedDeptFilter === dept
                    ? 'bg-stone-900 text-white'
                    : 'bg-white text-stone-600 border border-stone-200 hover:bg-stone-50'
                }`}
              >
                {dept}
              </button>
            ))}
          </div>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        ) : filteredVolunteers.length === 0 ? (
          <EmptyState
            icon={<UserCheck className="w-7 h-7 text-stone-400" />}
            title="No volunteers found"
            description="No registered volunteers match your current search query or department filter."
          />
        ) : (
          <div className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden">
            <Table>
              <TableHeader>
                <TableRow className="border-b border-stone-200 bg-stone-50/70">
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Volunteer Tutor</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Academic Department</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Teaching Competencies</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Weekly Workload</TableHead>
                  <TableHead className="text-xs font-semibold text-stone-600 py-3">Assigned Cohort</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-stone-100">
                {filteredVolunteers.map((vol) => {
                  const profile = vol.volunteerProfile;
                  let subjects: string[] = [];
                  try {
                    subjects = JSON.parse(profile?.teachingSubjects || '[]');
                  } catch {}

                  const workload = profile?.currentWorkloadHours || 0;
                  const maxHours = profile?.maxHoursPerWeek || 6;
                  const percentage = Math.min(100, Math.round((workload / maxHours) * 100));

                  return (
                    <TableRow key={vol.id} className="hover:bg-stone-50/60 transition-colors">
                      <TableCell className="py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-stone-100 border border-stone-200/80 text-stone-700 font-semibold text-xs flex items-center justify-center shrink-0">
                            {vol.fullName.charAt(0)}
                          </div>
                          <div>
                            <span className="font-medium text-stone-900 text-xs sm:text-sm block">
                              {vol.fullName}
                            </span>
                            <span className="text-[11px] text-stone-500 flex items-center gap-1 font-mono">
                              <Mail className="w-3 h-3 text-stone-400" />
                              {vol.email}
                            </span>
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <p className="text-xs font-medium text-stone-800">
                          {profile?.department || 'University Student'}
                        </p>
                        <span className="text-[11px] text-stone-400 font-mono">
                          {profile?.collegeRollNumber || 'No ID'} • {profile?.academicYear || 'UG'}
                        </span>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="flex flex-wrap gap-1 max-w-[220px]">
                          {subjects.length > 0 ? (
                            subjects.map((sub: string) => (
                              <Badge key={sub} variant="outline" size="sm">
                                {sub}
                              </Badge>
                            ))
                          ) : (
                            <span className="text-xs text-stone-400 italic">General foundational</span>
                          )}
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="space-y-1.5 w-36">
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-semibold text-stone-800">{workload} hrs</span>
                            <span className="text-stone-400 text-[11px]">/ {maxHours} max</span>
                          </div>
                          <div className="w-full bg-stone-100 rounded-full h-1.5 overflow-hidden">
                            <div
                              className={`h-full rounded-full transition-all ${
                                percentage >= 100
                                  ? 'bg-rose-500'
                                  : percentage >= 75
                                  ? 'bg-amber-500'
                                  : 'bg-emerald-600'
                              }`}
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="space-y-1">
                          {!vol.groupMemberships || vol.groupMemberships.length === 0 ? (
                            <span className="text-xs text-stone-400 italic">Unassigned</span>
                          ) : (
                            vol.groupMemberships.map((m: any) => (
                              <span
                                key={m.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-medium bg-stone-100 text-stone-700 border border-stone-200/70"
                              >
                                {m.group?.name || 'Cohort'} ({m.group?.dayOfWeek?.slice(0, 3)})
                              </span>
                            ))
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </div>
        )}

        <Modal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          title="Register New Volunteer Tutor"
          description="Add university student tutor with subject competencies and weekly capacity limit."
          maxWidth="lg"
        >
          <form onSubmit={handleRegisterVolunteer} className="space-y-3 pt-1">
            {formError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {formSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{formSuccess}</span>
              </div>
            )}

            <Input
              label="Full Name *"
              value={formData.fullName}
              onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
              placeholder="e.g. Tanvi Joshi"
              required
            />

            <div className="grid grid-cols-2 gap-3">
              <Input
                label="Email Address *"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                placeholder="tanvi@university.edu"
                required
              />
              <Input
                label="Phone Number"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+91 98XXX XXXXX"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <Input
                label="College Roll ID"
                value={formData.collegeRollNumber}
                onChange={(e) => setFormData({ ...formData, collegeRollNumber: e.target.value })}
                placeholder="HU2024-XX"
              />
              <Input
                label="Department"
                value={formData.department}
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                placeholder="e.g. Physics"
              />
              <Input
                label="Max Hours/Wk"
                type="number"
                value={formData.maxHoursPerWeek}
                onChange={(e) =>
                  setFormData({ ...formData, maxHoursPerWeek: parseInt(e.target.value, 10) || 6 })
                }
              />
            </div>

            <Input
              label="Short Bio / Teaching Passion"
              value={formData.bio}
              onChange={(e) => setFormData({ ...formData, bio: e.target.value })}
              placeholder="Passionate about teaching foundational algebra and science."
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={modalSubmitting}>
                Register Volunteer
              </Button>
            </div>
          </form>
        </Modal>
      </div>
    </AppShell>
  );
}
