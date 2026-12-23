import React, { useState, useEffect } from 'react';
import {
  CalendarDays,
  Plus,
  Users,
  Clock,
  MapPin,
  GraduationCap,
  ShieldCheck,
  AlertTriangle,
  UserPlus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Layers,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Badge } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

const DAYS = ['MONDAY', 'TUESDAY', 'WEDNESDAY', 'THURSDAY', 'FRIDAY', 'SATURDAY', 'SUNDAY'];

export default function GroupsPage() {
  const { user: currentUser } = useAuth();
  const [groups, setGroups] = useState<any[]>([]);
  const [allVolunteers, setAllVolunteers] = useState<any[]>([]);
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedDayFilter, setSelectedDayFilter] = useState('ALL');

  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createError, setCreateError] = useState('');

  const [activeRosterGroup, setActiveRosterGroup] = useState<any>(null);
  const [selectedVolunteerToAdd, setSelectedVolunteerToAdd] = useState('');
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState('');
  const [rosterActionError, setRosterActionError] = useState('');
  const [rosterActionSuccess, setRosterActionSuccess] = useState('');

  const [createFormData, setCreateFormData] = useState({
    name: '',
    dayOfWeek: 'MONDAY',
    timeSlotStart: '16:00',
    timeSlotEnd: '18:00',
    locationCenter: 'HUHC Sector 4 Center',
    maxVolunteers: 6,
    leaderUserId: '',
  });

  const loadGroups = async () => {
    setIsLoading(true);
    try {
      const url =
        selectedDayFilter === 'ALL'
          ? '/api/groups'
          : `/api/groups?day=${selectedDayFilter}`;
      const res = await apiFetch(url);
      const data = await res.json();
      if (res.ok) {
        setGroups(data.groups || []);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadVolunteersAndStudents = async () => {
    try {
      const [volRes, stuRes] = await Promise.all([
        apiFetch('/api/volunteers'),
        apiFetch('/api/students'),
      ]);
      const volData = await volRes.json();
      const stuData = await stuRes.json();
      if (volRes.ok) setAllVolunteers(volData.volunteers || []);
      if (stuRes.ok) setAllStudents(stuData.students || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadGroups();
    loadVolunteersAndStudents();
  }, [selectedDayFilter]);

  const handleCreateGroup = async (e: React.FormEvent) => {
    e.preventDefault();
    setCreateError('');
    setCreateSubmitting(true);

    try {
      const res = await apiFetch('/api/groups', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(createFormData),
      });

      const data = await res.json();
      if (!res.ok) {
        setCreateError(data.error || 'Failed to create group');
        setCreateSubmitting(false);
        return;
      }

      setIsCreateModalOpen(false);
      setCreateSubmitting(false);
      loadGroups();
    } catch {
      setCreateError('Error creating group');
      setCreateSubmitting(false);
    }
  };

  const refreshActiveGroup = async () => {
    const updatedRes = await apiFetch('/api/groups');
    const updatedData = await updatedRes.json();
    const updatedGroup = updatedData.groups?.find((g: any) => g.id === activeRosterGroup?.id);
    if (updatedGroup) setActiveRosterGroup(updatedGroup);
  };

  const handleAddVolunteerToGroup = async () => {
    if (!selectedVolunteerToAdd || !activeRosterGroup) return;
    setRosterActionError('');
    setRosterActionSuccess('');

    try {
      const res = await apiFetch(`/api/groups/${activeRosterGroup.id}/members`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ userId: selectedVolunteerToAdd, roleInGroup: 'MEMBER' }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRosterActionError(data.error || 'Failed to add volunteer');
        return;
      }

      setRosterActionSuccess('Volunteer added to cohort!');
      setSelectedVolunteerToAdd('');
      loadGroups();
      await refreshActiveGroup();
    } catch {
      setRosterActionError('Server error adding volunteer');
    }
  };

  const handleRemoveVolunteer = async (userId: string) => {
    if (!window.confirm('Remove volunteer from this weekly group?')) return;
    try {
      const res = await apiFetch(
        `/api/groups/${activeRosterGroup.id}/members?userId=${userId}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        loadGroups();
        await refreshActiveGroup();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleAddStudentToGroup = async () => {
    if (!selectedStudentToAdd || !activeRosterGroup) return;
    setRosterActionError('');
    setRosterActionSuccess('');

    try {
      const res = await apiFetch(`/api/groups/${activeRosterGroup.id}/students`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId: selectedStudentToAdd }),
      });

      const data = await res.json();
      if (!res.ok) {
        setRosterActionError(data.error || 'Failed to assign student');
        return;
      }

      setRosterActionSuccess('Student assigned to cohort!');
      setSelectedStudentToAdd('');
      loadGroups();
      await refreshActiveGroup();
    } catch {
      setRosterActionError('Server error assigning student');
    }
  };

  const handleRemoveStudent = async (studentId: string) => {
    if (!window.confirm('Remove student from this group cohort?')) return;
    try {
      const res = await apiFetch(
        `/api/groups/${activeRosterGroup.id}/students?studentId=${studentId}`,
        { method: 'DELETE' }
      );
      if (res.ok) {
        loadGroups();
        await refreshActiveGroup();
      }
    } catch (err) {
      console.error(err);
    }
  };

  const totalGroups = groups.length;
  const totalTutorsDeployed = groups.reduce((acc, g) => acc + (g.memberships?.length || 0), 0);
  const totalStudentsEnrolled = groups.reduce((acc, g) => acc + (g.studentLinks?.length || 0), 0);

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <CalendarDays className="w-3 h-3 text-amber-700" />
                <span>Weekly Recurring Schedules</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Volunteer Groups & Cohorts
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Organize weekly recurring tutoring teams, room centers, and student cohort allocations.
              </p>
            </div>

            {currentUser?.role === 'CLUB_HEAD' && (
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsCreateModalOpen(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Create Cohort Group
              </Button>
            )}
          </div>

          <div className="grid grid-cols-3 gap-3 mt-6">
            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Active Cohorts</span>
                <Layers className="w-3.5 h-3.5 text-stone-400" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">{totalGroups}</div>
              <div className="text-[11px] text-stone-500 mt-0.5">Across weekly schedule</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Tutors Deployed</span>
                <Users className="w-3.5 h-3.5 text-stone-400" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">{totalTutorsDeployed}</div>
              <div className="text-[11px] text-stone-500 mt-0.5">Cohort member slots</div>
            </div>

            <div className="p-3.5 rounded-lg bg-stone-50 border border-stone-200/70">
              <div className="flex items-center justify-between text-xs text-stone-500 mb-1">
                <span>Students Enrolled</span>
                <GraduationCap className="w-3.5 h-3.5 text-stone-400" />
              </div>
              <div className="text-2xl font-semibold text-stone-900">{totalStudentsEnrolled}</div>
              <div className="text-[11px] text-stone-500 mt-0.5">Regularly scheduled</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 bg-stone-50/70 p-1.5 rounded-lg border border-stone-200/70">
          <button
            onClick={() => setSelectedDayFilter('ALL')}
            className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
              selectedDayFilter === 'ALL'
                ? 'bg-stone-900 text-white shadow-subtle'
                : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
            }`}
          >
            All Days ({groups.length})
          </button>
          {DAYS.map((day) => {
            const count = groups.filter((g) => g.dayOfWeek === day).length;
            return (
              <button
                key={day}
                onClick={() => setSelectedDayFilter(day)}
                className={`px-3 py-1.5 rounded-md text-xs font-medium whitespace-nowrap transition-colors ${
                  selectedDayFilter === day
                    ? 'bg-stone-900 text-white shadow-subtle'
                    : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                }`}
              >
                {day.slice(0, 3)} {count > 0 && `(${count})`}
              </button>
            );
          })}
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-48 w-full" />
          </div>
        ) : groups.length === 0 ? (
          <EmptyState
            icon={<CalendarDays className="w-7 h-7 text-stone-400" />}
            title="No volunteer groups found"
            description="No recurring weekly groups are scheduled for this day filter."
            actionLabel={currentUser?.role === 'CLUB_HEAD' ? 'Create Group' : undefined}
            onAction={() => setIsCreateModalOpen(true)}
          />
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            {groups.map((group) => {
              const leader = group.memberships?.find((m: any) => m.roleInGroup === 'LEADER')?.user;
              const members = group.memberships?.map((m: any) => m.user) || [];
              const students = group.studentLinks?.map((sl: any) => sl.student) || [];

              return (
                <div
                  key={group.id}
                  className="bg-white border border-stone-200/80 rounded-lg shadow-sm flex flex-col justify-between overflow-hidden hover:border-stone-300 transition-colors"
                >
                  <div>
                    <div className="p-4 border-b border-stone-100 bg-stone-50/50 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded text-[11px] font-semibold bg-stone-200/80 text-stone-800">
                          {group.dayOfWeek}
                        </span>
                        <span className="text-xs text-stone-500 font-mono flex items-center gap-1">
                          <Clock className="w-3 h-3 text-stone-400" />
                          {group.timeSlotStart} – {group.timeSlotEnd}
                        </span>
                      </div>
                      {leader && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200/60">
                          <ShieldCheck className="w-3 h-3 text-emerald-600" />
                          Leader: {leader.fullName}
                        </span>
                      )}
                    </div>

                    <div className="p-5 space-y-4">
                      <div>
                        <h3 className="text-base font-semibold text-stone-900">{group.name}</h3>
                        <div className="flex items-center gap-1.5 text-xs text-stone-500 mt-1">
                          <MapPin className="w-3.5 h-3.5 text-stone-400 shrink-0" />
                          <span>{group.locationCenter || 'Campus Center'}</span>
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider">
                            Volunteer Tutors ({members.length} / {group.maxVolunteers || 6})
                          </span>
                        </div>
                        {members.length === 0 ? (
                          <p className="text-xs text-stone-400 italic">No tutors assigned yet.</p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {members.map((vol: any) => (
                              <span
                                key={vol.id}
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-stone-100 text-stone-800 border border-stone-200/70"
                              >
                                {vol.fullName}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div>
                        <span className="text-[11px] font-medium text-stone-500 uppercase tracking-wider block mb-2">
                          Cohort Students ({students.length})
                        </span>
                        {students.length === 0 ? (
                          <p className="text-xs text-stone-400 italic">No students linked to this cohort.</p>
                        ) : (
                          <div className="flex flex-wrap gap-1.5">
                            {students.map((stu: any) => (
                              <Badge key={stu.id} variant="outline" size="sm">
                                {stu.fullName} ({stu.standardDisplay})
                              </Badge>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="px-5 py-3 bg-stone-50/70 border-t border-stone-100 flex items-center justify-between">
                    <span className="text-[11px] text-stone-400">
                      {group.sessions?.length || 0} historical sessions
                    </span>
                    {currentUser?.role === 'CLUB_HEAD' && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setActiveRosterGroup(group);
                          setRosterActionError('');
                          setRosterActionSuccess('');
                        }}
                        icon={<Users className="w-3.5 h-3.5 text-stone-600" />}
                      >
                        Manage Cohort Roster
                      </Button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <Modal
          isOpen={isCreateModalOpen}
          onClose={() => setIsCreateModalOpen(false)}
          title="Create Weekly Volunteer Cohort"
          description="Establish recurring weekly tutoring slot for university tutors and students."
          maxWidth="md"
        >
          <form onSubmit={handleCreateGroup} className="space-y-3 pt-1">
            {createError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{createError}</span>
              </div>
            )}

            <Input
              label="Group Name *"
              value={createFormData.name}
              onChange={(e) => setCreateFormData({ ...createFormData, name: e.target.value })}
              placeholder="e.g. Wednesday Foundational Math Explorers"
              required
            />

            <div className="grid grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-700 mb-1.5">
                  Day of Week
                </label>
                <select
                  value={createFormData.dayOfWeek}
                  onChange={(e) => setCreateFormData({ ...createFormData, dayOfWeek: e.target.value })}
                  className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>

              <Input
                label="Start Time"
                value={createFormData.timeSlotStart}
                onChange={(e) => setCreateFormData({ ...createFormData, timeSlotStart: e.target.value })}
                placeholder="16:00"
                required
              />

              <Input
                label="End Time"
                value={createFormData.timeSlotEnd}
                onChange={(e) => setCreateFormData({ ...createFormData, timeSlotEnd: e.target.value })}
                placeholder="18:00"
                required
              />
            </div>

            <Input
              label="Tutoring Center Location"
              value={createFormData.locationCenter}
              onChange={(e) => setCreateFormData({ ...createFormData, locationCenter: e.target.value })}
              placeholder="e.g. Sector 4 Community Library"
            />

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Designate Group Leader
              </label>
              <select
                value={createFormData.leaderUserId}
                onChange={(e) => setCreateFormData({ ...createFormData, leaderUserId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                <option value="">-- Select Volunteer Leader (Optional) --</option>
                {allVolunteers.map((v) => (
                  <option key={v.id} value={v.id}>
                    {v.fullName} ({v.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsCreateModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={createSubmitting}>
                Save Cohort
              </Button>
            </div>
          </form>
        </Modal>

        {activeRosterGroup && (
          <Modal
            isOpen={!!activeRosterGroup}
            onClose={() => setActiveRosterGroup(null)}
            title={`Manage Cohort: ${activeRosterGroup.name}`}
            description={`${activeRosterGroup.dayOfWeek} (${activeRosterGroup.timeSlotStart} – ${activeRosterGroup.timeSlotEnd}) • ${activeRosterGroup.locationCenter || 'Campus Center'}`}
            maxWidth="xl"
          >
            <div className="space-y-6 pt-1">
              {rosterActionError && (
                <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <div>
                    <strong className="block font-semibold">Scheduling Conflict or Error:</strong>
                    <span>{rosterActionError}</span>
                  </div>
                </div>
              )}

              {rosterActionSuccess && (
                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{rosterActionSuccess}</span>
                </div>
              )}

              <div className="space-y-3">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Group Volunteer Tutors ({activeRosterGroup.memberships?.length || 0})
                </h4>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedVolunteerToAdd}
                    onChange={(e) => setSelectedVolunteerToAdd(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  >
                    <option value="">-- Select Volunteer to Add --</option>
                    {allVolunteers.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.fullName} ({v.volunteerProfile?.currentWorkloadHours || 0}/
                        {v.volunteerProfile?.maxHoursPerWeek || 6} hrs)
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleAddVolunteerToGroup}
                    disabled={!selectedVolunteerToAdd}
                    icon={<UserPlus className="w-3.5 h-3.5" />}
                  >
                    Add Tutor
                  </Button>
                </div>

                <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg overflow-hidden bg-white">
                  {activeRosterGroup.memberships?.map((m: any) => (
                    <div
                      key={m.id}
                      className="p-2.5 px-3 flex items-center justify-between text-xs hover:bg-stone-50/70"
                    >
                      <div>
                        <span className="font-medium text-stone-900">{m.user.fullName}</span>
                        <span className="text-[11px] text-stone-400 ml-2 font-mono">({m.user.email})</span>
                        {m.roleInGroup === 'LEADER' && (
                          <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/60">
                            Cohort Leader
                          </span>
                        )}
                      </div>
                      <button
                        onClick={() => handleRemoveVolunteer(m.user.id)}
                        className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                        title="Remove volunteer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 pt-3 border-t border-stone-200">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-stone-700">
                  Assigned Cohort Students ({activeRosterGroup.studentLinks?.length || 0})
                </h4>

                <div className="flex items-center gap-2">
                  <select
                    value={selectedStudentToAdd}
                    onChange={(e) => setSelectedStudentToAdd(e.target.value)}
                    className="flex-1 px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                  >
                    <option value="">-- Select Student to Assign --</option>
                    {allStudents.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.fullName} ({s.standardDisplay} • {s.board})
                      </option>
                    ))}
                  </select>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={handleAddStudentToGroup}
                    disabled={!selectedStudentToAdd}
                    icon={<Plus className="w-3.5 h-3.5" />}
                  >
                    Assign Student
                  </Button>
                </div>

                <div className="divide-y divide-stone-100 border border-stone-200 rounded-lg overflow-hidden bg-white">
                  {activeRosterGroup.studentLinks?.map((sl: any) => (
                    <div
                      key={sl.id}
                      className="p-2.5 px-3 flex items-center justify-between text-xs hover:bg-stone-50/70"
                    >
                      <div>
                        <span className="font-medium text-stone-900">{sl.student.fullName}</span>
                        <span className="text-[11px] text-stone-500 ml-2">
                          ({sl.student.standardDisplay} • {sl.student.board})
                        </span>
                      </div>
                      <button
                        onClick={() => handleRemoveStudent(sl.student.id)}
                        className="text-stone-400 hover:text-rose-600 p-1 transition-colors"
                        title="Remove student"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}
