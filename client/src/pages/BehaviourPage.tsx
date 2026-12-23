import React, { useState, useEffect } from 'react';
import {
  Plus,
  Lock,
  Heart,
  CheckCircle2,
  AlertCircle,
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

export default function BehaviourPage() {
  const { user: currentUser } = useAuth();
  const [activeTab, setActiveTab] = useState<'observations' | 'confidential'>('observations');
  const [observations, setObservations] = useState<any[]>([]);
  const [incidents, setIncidents] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [isObsModalOpen, setIsObsModalOpen] = useState(false);
  const [obsSubmitting, setObsSubmitting] = useState(false);
  const [obsError, setObsError] = useState('');
  const [obsData, setObsData] = useState({
    studentId: '',
    observationType: 'POSITIVE',
    description: '',
    positiveReinforcementGiven: '',
    actionTaken: '',
  });

  const [isIncidentModalOpen, setIsIncidentModalOpen] = useState(false);
  const [incidentSubmitting, setIncidentSubmitting] = useState(false);
  const [incidentError, setIncidentError] = useState('');
  const [incidentSuccess, setIncidentSuccess] = useState('');
  const [incidentData, setIncidentData] = useState({
    studentId: '',
    severity: 'MODERATE',
    incidentDetails: '',
    witnessNames: '',
  });

  const [activeResolveIncident, setActiveResolveIncident] = useState<any>(null);
  const [resolveActionTaken, setResolveActionTaken] = useState('');
  const [resolveSubmitting, setResolveSubmitting] = useState(false);

  const loadObservations = async () => {
    setIsLoading(true);
    try {
      const res = await apiFetch('/api/behaviour');
      const d = await res.json();
      if (res.ok) setObservations(d.observations || []);
    } catch (err) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadIncidents = async () => {
    try {
      const res = await apiFetch('/api/incidents');
      const d = await res.json();
      if (res.ok) setIncidents(d.incidents || []);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => {
    loadObservations();
    apiFetch('/api/students')
      .then((res) => res.json())
      .then((d) => {
        if (d.students) {
          setStudents(d.students);
          if (d.students.length > 0) {
            setObsData((prev) => ({ ...prev, studentId: d.students[0].id }));
            setIncidentData((prev) => ({ ...prev, studentId: d.students[0].id }));
          }
        }
      });
  }, []);

  useEffect(() => {
    if (activeTab === 'confidential' && currentUser?.role === 'CLUB_HEAD') {
      loadIncidents();
    }
  }, [activeTab, currentUser]);

  const handleRecordObservation = async (e: React.FormEvent) => {
    e.preventDefault();
    setObsError('');
    setObsSubmitting(true);
    try {
      const res = await apiFetch('/api/behaviour', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(obsData),
      });
      const data = await res.json();
      if (!res.ok) {
        setObsError(data.error || 'Failed to record observation');
        setObsSubmitting(false);
        return;
      }
      setIsObsModalOpen(false);
      setObsSubmitting(false);
      loadObservations();
    } catch {
      setObsError('Error recording observation');
      setObsSubmitting(false);
    }
  };

  const handleSubmitConfidentialIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    setIncidentError('');
    setIncidentSuccess('');
    setIncidentSubmitting(true);
    try {
      const res = await apiFetch('/api/incidents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(incidentData),
      });
      const data = await res.json();
      if (!res.ok) {
        setIncidentError(data.error || 'Failed to file report');
        setIncidentSubmitting(false);
        return;
      }
      setIncidentSuccess('Confidential report submitted safely. Club Heads notified.');
      setIncidentSubmitting(false);
      setTimeout(() => {
        setIsIncidentModalOpen(false);
        setIncidentSuccess('');
        if (currentUser?.role === 'CLUB_HEAD') loadIncidents();
      }, 1400);
    } catch {
      setIncidentError('Error filing report');
      setIncidentSubmitting(false);
    }
  };

  const handleResolveIncident = async (e: React.FormEvent) => {
    e.preventDefault();
    setResolveSubmitting(true);
    try {
      const res = await apiFetch(`/api/incidents/${activeResolveIncident.id}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ actionTaken: resolveActionTaken, resolutionStatus: 'RESOLVED' }),
      });
      if (res.ok) {
        setActiveResolveIncident(null);
        setResolveActionTaken('');
        loadIncidents();
      }
    } catch (err) {
      console.error(err);
    } finally {
      setResolveSubmitting(false);
    }
  };

  const isClubHead = currentUser?.role === 'CLUB_HEAD';

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <Heart className="w-3 h-3 text-amber-700" />
                <span>Student Wellbeing & Positive Guidance</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Classroom Engagement & Observations
              </h1>
              <p className="text-sm text-stone-600 mt-1">
                Positive reinforcement logs, engagement tracking, and strictly isolated confidential incident reporting.
              </p>
            </div>

            <div className="flex items-center gap-2.5">
              <Button
                variant="primary"
                size="md"
                onClick={() => setIsObsModalOpen(true)}
                icon={<Plus className="w-4 h-4" />}
              >
                Log Observation
              </Button>
              <Button
                variant="outline"
                size="md"
                className="border-stone-300 text-stone-700 bg-stone-50 hover:bg-stone-100"
                onClick={() => setIsIncidentModalOpen(true)}
                icon={<Lock className="w-4 h-4 text-stone-500" />}
              >
                Report Confidential Incident
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 border-b border-stone-200">
          <button
            onClick={() => setActiveTab('observations')}
            className={`pb-3 px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'observations'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Heart className="w-4 h-4" />
            <span>Observations & Praise ({observations.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('confidential')}
            className={`pb-3 px-3 text-xs sm:text-sm font-medium border-b-2 transition-colors flex items-center gap-2 ${
              activeTab === 'confidential'
                ? 'border-stone-900 text-stone-900'
                : 'border-transparent text-stone-500 hover:text-stone-800'
            }`}
          >
            <Lock className="w-4 h-4" />
            <span>Confidential Incident Vault {isClubHead && `(${incidents.length})`}</span>
          </button>
        </div>

        {activeTab === 'observations' && (
          <div className="space-y-4">
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-16 w-full" />
                <Skeleton className="h-20 w-full" />
              </div>
            ) : observations.length === 0 ? (
              <EmptyState
                icon={<Heart className="w-7 h-7 text-stone-400" />}
                title="No behaviour observations recorded"
                description="Record positive participation, peer cooperation, or focus milestones."
                actionLabel="Log Observation"
                onAction={() => setIsObsModalOpen(true)}
              />
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {observations.map((obs) => (
                  <div
                    key={obs.id}
                    className="bg-white border border-stone-200/80 rounded-lg p-5 shadow-sm space-y-3 hover:border-stone-300 transition-colors"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-sm text-stone-900">
                        {obs.student.fullName} ({obs.student.standardDisplay})
                      </span>
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          obs.observationType === 'POSITIVE' ||
                          obs.observationType === 'PEER_COOPERATION' ||
                          obs.observationType === 'PARTICIPATION_HIGH'
                            ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/70'
                            : 'bg-amber-50 text-amber-800 border border-amber-200/70'
                        }`}
                      >
                        {obs.observationType.replace('_', ' ')}
                      </span>
                    </div>

                    <p className="text-xs text-stone-700 leading-relaxed">{obs.description}</p>

                    {obs.positiveReinforcementGiven && (
                      <div className="p-3 rounded-md bg-stone-50 border border-stone-200/80 text-stone-800 text-xs">
                        <strong className="font-medium text-stone-900">Praise Given:</strong>{' '}
                        {obs.positiveReinforcementGiven}
                      </div>
                    )}

                    <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400 font-mono">
                      <span>Observed by: {obs.volunteer?.fullName || 'Volunteer'}</span>
                      <span>{new Date(obs.createdAt).toLocaleDateString()}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'confidential' && (
          <div className="space-y-4">
            {!isClubHead ? (
              <div className="bg-stone-50 border border-stone-200 rounded-lg p-8 text-center space-y-3">
                <div className="w-10 h-10 rounded-full bg-stone-200 text-stone-700 flex items-center justify-center mx-auto">
                  <Lock className="w-5 h-5" />
                </div>
                <h3 className="text-base font-serif font-bold text-stone-900">
                  Confidential Safety & Hardship Vault
                </h3>
                <p className="text-xs text-stone-600 max-w-md mx-auto leading-relaxed">
                  To safeguard student dignity and privacy, historical incident logs are accessible exclusively to Club Heads. Volunteers may submit a report at any time below.
                </p>
                <Button
                  variant="primary"
                  size="md"
                  onClick={() => setIsIncidentModalOpen(true)}
                  icon={<Plus className="w-4 h-4" />}
                >
                  File Confidential Incident Report
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-stone-700 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-stone-500" />
                    Club Head Confidential Vault ({incidents.length} Records)
                  </span>
                </div>

                {incidents.length === 0 ? (
                  <EmptyState
                    icon={<CheckCircle2 className="w-7 h-7 text-emerald-600" />}
                    title="No incident reports"
                    description="No safety, distress, or confidential incident reports on file."
                  />
                ) : (
                  <div className="space-y-3">
                    {incidents.map((inc) => (
                      <div
                        key={inc.id}
                        className="bg-white border border-stone-200/80 rounded-lg p-5 shadow-sm space-y-3"
                      >
                        <div className="flex items-center justify-between flex-wrap gap-2">
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                inc.severity === 'CRITICAL' || inc.severity === 'HIGH'
                                  ? 'bg-rose-50 text-rose-800 border border-rose-200/80'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                              }`}
                            >
                              {inc.severity} Severity
                            </span>
                            <span className="font-semibold text-stone-900 text-sm">
                              Student: {inc.student?.fullName} ({inc.student?.standardDisplay})
                            </span>
                          </div>

                          <div className="flex items-center gap-2">
                            <span
                              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                                inc.resolutionStatus === 'RESOLVED'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200/80'
                                  : 'bg-amber-50 text-amber-800 border border-amber-200/80'
                              }`}
                            >
                              {inc.resolutionStatus}
                            </span>
                            {inc.resolutionStatus !== 'RESOLVED' && (
                              <Button
                                variant="primary"
                                size="sm"
                                onClick={() => {
                                  setActiveResolveIncident(inc);
                                  setResolveActionTaken('');
                                }}
                                icon={<Check className="w-3.5 h-3.5" />}
                              >
                                Resolve
                              </Button>
                            )}
                          </div>
                        </div>

                        <p className="text-xs text-stone-700 leading-relaxed">{inc.incidentDetails}</p>

                        {inc.witnessNames && (
                          <p className="text-[11px] text-stone-500 font-mono">
                            Witnesses: {inc.witnessNames}
                          </p>
                        )}

                        {(inc.clubHeadActionTaken || inc.actionTaken) && (
                          <div className="p-3 rounded-md bg-stone-50 border border-stone-200/80 text-xs text-stone-800">
                            <strong className="font-semibold">Resolution Action:</strong>{' '}
                            {inc.clubHeadActionTaken || inc.actionTaken}
                          </div>
                        )}

                        <div className="pt-2 border-t border-stone-100 flex items-center justify-between text-[11px] text-stone-400 font-mono">
                          <span>Filed by: {inc.reporterUser?.fullName || 'Volunteer'}</span>
                          <span>{new Date(inc.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        )}

        <Modal
          isOpen={isObsModalOpen}
          onClose={() => setIsObsModalOpen(false)}
          title="Log Behaviour & Engagement Observation"
          description="Record classroom participation, peer support, or focus milestones."
          maxWidth="md"
        >
          <form onSubmit={handleRecordObservation} className="space-y-3 pt-1">
            {obsError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{obsError}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Select Student *
              </label>
              <select
                value={obsData.studentId}
                onChange={(e) => setObsData({ ...obsData, studentId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                required
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.standardDisplay})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Observation Type
              </label>
              <select
                value={obsData.observationType}
                onChange={(e) => setObsData({ ...obsData, observationType: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                <option value="POSITIVE">Positive Engagement</option>
                <option value="PEER_COOPERATION">Peer Cooperation & Kindness</option>
                <option value="PARTICIPATION_HIGH">Active Hand-raising / Participation</option>
                <option value="NEUTRAL">Neutral Daily Check</option>
                <option value="NEEDS_ATTENTION">Needs Gentle Re-focusing</option>
              </select>
            </div>

            <Input
              label="Observation Details *"
              value={obsData.description}
              onChange={(e) => setObsData({ ...obsData, description: e.target.value })}
              placeholder="e.g. Patiently explained subtraction borrowing to adjacent classmate."
              required
            />

            <Input
              label="Positive Reinforcement Given"
              value={obsData.positiveReinforcementGiven}
              onChange={(e) =>
                setObsData({ ...obsData, positiveReinforcementGiven: e.target.value })
              }
              placeholder="e.g. Verbal praise in front of cohort + awarded effort badge"
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsObsModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={obsSubmitting}>
                Save Observation
              </Button>
            </div>
          </form>
        </Modal>

        <Modal
          isOpen={isIncidentModalOpen}
          onClose={() => setIsIncidentModalOpen(false)}
          title="File Confidential Incident Report"
          description="Restricted report directly routed to Club Heads for safety and safeguarding."
          maxWidth="md"
        >
          <form onSubmit={handleSubmitConfidentialIncident} className="space-y-3 pt-1">
            {incidentError && (
              <div className="p-3 rounded-lg bg-rose-50 border border-rose-200/80 text-xs text-rose-800 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-600 shrink-0" />
                <span>{incidentError}</span>
              </div>
            )}

            {incidentSuccess && (
              <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200/80 text-xs text-emerald-800 flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{incidentSuccess}</span>
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Student Involved *
              </label>
              <select
                value={incidentData.studentId}
                onChange={(e) => setIncidentData({ ...incidentData, studentId: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
                required
              >
                {students.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.fullName} ({s.standardDisplay})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-700 mb-1.5">
                Severity Level
              </label>
              <select
                value={incidentData.severity}
                onChange={(e) => setIncidentData({ ...incidentData, severity: e.target.value })}
                className="w-full px-3 py-2 text-xs bg-white border border-stone-300 rounded-lg text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-400"
              >
                <option value="LOW">Low - Minor friction</option>
                <option value="MODERATE">Moderate - Distressed or disruptive</option>
                <option value="HIGH">High - Significant hardship / emotional distress</option>
                <option value="CRITICAL">Critical - Immediate safety or wellbeing concern</option>
              </select>
            </div>

            <Input
              label="Incident Details *"
              value={incidentData.incidentDetails}
              onChange={(e) => setIncidentData({ ...incidentData, incidentDetails: e.target.value })}
              placeholder="Factual description of the event or circumstance observed."
              required
            />

            <Input
              label="Witnesses / Present Tutors"
              value={incidentData.witnessNames}
              onChange={(e) => setIncidentData({ ...incidentData, witnessNames: e.target.value })}
              placeholder="e.g. Volunteer Priya, Volunteer Rohan"
            />

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsIncidentModalOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" isLoading={incidentSubmitting}>
                Submit Report Securely
              </Button>
            </div>
          </form>
        </Modal>

        {activeResolveIncident && (
          <Modal
            isOpen={!!activeResolveIncident}
            onClose={() => setActiveResolveIncident(null)}
            title="Resolve Incident Report"
            description={`Student: ${activeResolveIncident.student?.fullName}`}
            maxWidth="md"
          >
            <form onSubmit={handleResolveIncident} className="space-y-3 pt-1">
              <div className="p-3 bg-stone-50 border border-stone-200 rounded-lg text-xs text-stone-700">
                <strong className="block text-stone-900 font-semibold mb-1">Incident Report:</strong>
                {activeResolveIncident.incidentDetails}
              </div>

              <Input
                label="Administrative Action Taken *"
                value={resolveActionTaken}
                onChange={(e) => setResolveActionTaken(e.target.value)}
                placeholder="e.g. Met with student, adjusted cohort group, and briefed new tutor."
                required
              />

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-200">
                <Button type="button" variant="outline" size="sm" onClick={() => setActiveResolveIncident(null)}>
                  Cancel
                </Button>
                <Button type="submit" variant="primary" size="sm" isLoading={resolveSubmitting}>
                  Mark as Resolved
                </Button>
              </div>
            </form>
          </Modal>
        )}
      </div>
    </AppShell>
  );
}
