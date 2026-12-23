import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  BarChart3,
  Download,
  Filter,
} from 'lucide-react';
import { AppShell } from '@/components/layout/AppShell';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Skeleton';
import { useAuth } from '@/context/AuthContext';
import { apiFetch } from '@/lib/api';

const GRADE_OPTIONS = [
  { value: 'ALL', label: 'All Classes' },
  { value: 'NURSERY', label: 'Nursery' },
  { value: 'LKG', label: 'LKG' },
  { value: 'UKG', label: 'UKG' },
  { value: 'CLASS_1', label: 'Class 1' },
  { value: 'CLASS_2', label: 'Class 2' },
  { value: 'CLASS_3', label: 'Class 3' },
  { value: 'CLASS_4', label: 'Class 4' },
  { value: 'CLASS_5', label: 'Class 5' },
  { value: 'CLASS_6', label: 'Class 6' },
  { value: 'CLASS_7', label: 'Class 7' },
  { value: 'CLASS_8', label: 'Class 8' },
  { value: 'CLASS_9', label: 'Class 9' },
  { value: 'CLASS_10', label: 'Class 10' },
];

const BOARD_OPTIONS = [
  { value: 'ALL', label: 'All Boards' },
  { value: 'CBSE', label: 'CBSE' },
  { value: 'UP_BOARD', label: 'UP Board' },
];

export default function AnalyticsPage() {
  const { user: currentUser } = useAuth();
  const [loading, setLoading] = useState(true);
  const [boardFilter, setBoardFilter] = useState('ALL');
  const [gradeFilter, setGradeFilter] = useState('ALL');
  const [analyticsData, setAnalyticsData] = useState<any>(null);

  async function fetchAnalytics() {
    setLoading(true);
    try {
      const res = await apiFetch(`/api/analytics?board=${boardFilter}&gradeLevel=${gradeFilter}`);
      if (res.ok) {
        const data = await res.json();
        setAnalyticsData(data);
      }
    } catch (err) {
      console.error('Error fetching analytics:', err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchAnalytics();
  }, [boardFilter, gradeFilter]);

  function handleExportCSV() {
    if (!analyticsData) return;

    const rows = [
      ['HUHC ASPIRE — ORGANIZATION ANALYTICS REPORT'],
      [`Generated On: ${new Date().toLocaleString('en-IN')}`],
      [`Filters Applied: Board=${boardFilter}, GradeLevel=${gradeFilter}`],
      [],
      ['EXECUTIVE SUMMARY'],
      ['Metric', 'Value'],
      ['Total Active Students', analyticsData.summary.totalStudents],
      ['CBSE Students', analyticsData.summary.cbseStudentsCount],
      ['UP Board Students', analyticsData.summary.upBoardStudentsCount],
      ['Total Volunteers', analyticsData.summary.totalVolunteers],
      ['Active Groups', analyticsData.summary.totalGroups],
      ['Completed Sessions', analyticsData.summary.completedSessions],
      ['Teaching Hours Delivered', `${analyticsData.summary.estimatedHoursDelivered} hrs`],
      ['Global Attendance Rate', `${analyticsData.summary.attendanceRate}%`],
      ['Homework Completion Rate', `${analyticsData.summary.homeworkCompletionRate}%`],
      ['Pedagogical Mastery Rate', `${analyticsData.summary.masteryRate}%`],
      [],
      ['UNDERSTANDING LEVEL DISTRIBUTION'],
      ['Understanding Tier', 'Recorded Observations Count'],
      ['Struggling (Requires Remediation)', analyticsData.understandingDistribution.counts.STRUGGLING],
      ['Developing (Needs Practice)', analyticsData.understandingDistribution.counts.DEVELOPING],
      ['Proficient (Independent)', analyticsData.understandingDistribution.counts.PROFICIENT],
      ['Mastered (Ready to Advance)', analyticsData.understandingDistribution.counts.MASTERED],
      [],
      ['VOLUNTEER CONTRIBUTIONS'],
      ['Volunteer Name', 'Department', 'Year', 'Hours Delivered', 'Sessions Count'],
      ...analyticsData.volunteerRankings.map((v: any) => [
        v.name,
        v.department,
        v.academicYear,
        `${v.hoursDelivered} hrs`,
        v.sessionsCount,
      ]),
      [],
      ['AT-RISK / CONTINUITY RADAR'],
      ['Student Name', 'Registration ID', 'Class', 'Board', 'Recent Pedagogical Need'],
      ...analyticsData.atRiskStudents.map((s: any) => [
        s.name,
        s.registrationNumber,
        s.gradeLevel,
        s.board,
        `"${s.recentStruggle.replace(/"/g, '""')}"`,
      ]),
    ];

    const csvContent = 'data:text/csv;charset=utf-8,' + rows.map((e) => e.join(',')).join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `huhc-analytics-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  const summary = analyticsData?.summary || {};
  const understanding = analyticsData?.understandingDistribution || { counts: {}, total: 0 };
  const demographics = analyticsData?.demographics || {};
  const totalUnderstanding = understanding.total || 1;

  return (
    <AppShell user={currentUser}>
      <div className="space-y-6 max-w-7xl mx-auto">
        <div className="border-b border-stone-200/80 pb-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-amber-50 text-amber-900 border border-amber-200/70 mb-2">
                <BarChart3 className="w-3 h-3 text-amber-700" />
                <span>Empirical Impact & Academic Progression</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-serif font-bold text-stone-900 tracking-tight">
                Organization Analytics & Impact Dashboard
              </h1>
              <p className="text-sm text-stone-600 mt-1 max-w-2xl">
                Real-time operational statistics synthesized directly from persistent database records across students, teaching hours, homework rates, and pedagogical understanding.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5 bg-white border border-stone-300 rounded-md px-2.5 py-1.5 shadow-subtle">
                <Filter className="w-3.5 h-3.5 text-stone-400" />
                <select
                  value={boardFilter}
                  onChange={(e) => setBoardFilter(e.target.value)}
                  className="text-xs font-medium text-stone-700 bg-transparent focus:outline-none"
                >
                  {BOARD_OPTIONS.map((b) => (
                    <option key={b.value} value={b.value}>
                      {b.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-center gap-1.5 bg-white border border-stone-300 rounded-md px-2.5 py-1.5 shadow-subtle">
                <select
                  value={gradeFilter}
                  onChange={(e) => setGradeFilter(e.target.value)}
                  className="text-xs font-medium text-stone-700 bg-transparent focus:outline-none"
                >
                  {GRADE_OPTIONS.map((g) => (
                    <option key={g.value} value={g.value}>
                      {g.label}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={handleExportCSV}
                disabled={loading || !analyticsData}
                icon={<Download className="w-3.5 h-3.5" />}
              >
                Export CSV
              </Button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
          <div className="p-4 bg-white border border-stone-200/80 rounded-lg shadow-sm">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Active Students
            </span>
            <div className="text-2xl md:text-3xl font-bold text-stone-900">
              {loading ? <Skeleton className="h-8 w-16" /> : summary.totalStudents}
            </div>
            <div className="text-[11px] text-stone-500 mt-1">
              {summary.cbseStudentsCount} CBSE • {summary.upBoardStudentsCount} UP Board
            </div>
          </div>

          <div className="p-4 bg-white border border-stone-200/80 rounded-lg shadow-sm">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Hours Delivered
            </span>
            <div className="text-2xl md:text-3xl font-bold text-stone-900">
              {loading ? <Skeleton className="h-8 w-16" /> : `${summary.estimatedHoursDelivered} hrs`}
            </div>
            <div className="text-[11px] text-stone-500 mt-1">
              {summary.completedSessions} completed sessions
            </div>
          </div>

          <div className="p-4 bg-white border border-stone-200/80 rounded-lg shadow-sm">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Attendance Rate
            </span>
            <div className="text-2xl md:text-3xl font-bold text-stone-900">
              {loading ? <Skeleton className="h-8 w-16" /> : `${summary.attendanceRate}%`}
            </div>
            <div className="text-[11px] text-stone-500 mt-1">Across weekly cohorts</div>
          </div>

          <div className="p-4 bg-white border border-stone-200/80 rounded-lg shadow-sm">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Homework Rate
            </span>
            <div className="text-2xl md:text-3xl font-bold text-stone-900">
              {loading ? <Skeleton className="h-8 w-16" /> : `${summary.homeworkCompletionRate}%`}
            </div>
            <div className="text-[11px] text-stone-500 mt-1">
              {summary.pendingHomeworks} pending checks
            </div>
          </div>

          <div className="p-4 bg-white border border-stone-200/80 rounded-lg shadow-sm col-span-2 md:col-span-1">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-500 block mb-1">
              Mastery Rate
            </span>
            <div className="text-2xl md:text-3xl font-bold text-stone-900">
              {loading ? <Skeleton className="h-8 w-16" /> : `${summary.masteryRate}%`}
            </div>
            <div className="text-[11px] text-stone-500 mt-1">Proficient or Mastered</div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-5 bg-white border border-stone-200/80 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-stone-900 text-sm">
                  Pedagogical Understanding Taxonomy
                </h3>
                <p className="text-xs text-stone-500">
                  Distribution of {understanding.total} logged teaching progress records
                </p>
              </div>
              <Badge variant="outline" size="sm">
                4-Tier Taxonomy
              </Badge>
            </div>

            <div className="space-y-4">
              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-1">
                  <span className="text-rose-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-rose-500 inline-block"></span>
                    Struggling (Requires Handover Remediation)
                  </span>
                  <span className="text-stone-700 font-mono">
                    {understanding.counts?.STRUGGLING || 0} (
                    {Math.round(((understanding.counts?.STRUGGLING || 0) / totalUnderstanding) * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-rose-500 rounded-full transition-all"
                    style={{
                      width: `${Math.round(((understanding.counts?.STRUGGLING || 0) / totalUnderstanding) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-1">
                  <span className="text-amber-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-amber-500 inline-block"></span>
                    Developing (Understands with Guidance)
                  </span>
                  <span className="text-stone-700 font-mono">
                    {understanding.counts?.DEVELOPING || 0} (
                    {Math.round(((understanding.counts?.DEVELOPING || 0) / totalUnderstanding) * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-amber-500 rounded-full transition-all"
                    style={{
                      width: `${Math.round(((understanding.counts?.DEVELOPING || 0) / totalUnderstanding) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-1">
                  <span className="text-sky-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-sky-500 inline-block"></span>
                    Proficient (Solves Independently)
                  </span>
                  <span className="text-stone-700 font-mono">
                    {understanding.counts?.PROFICIENT || 0} (
                    {Math.round(((understanding.counts?.PROFICIENT || 0) / totalUnderstanding) * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-sky-500 rounded-full transition-all"
                    style={{
                      width: `${Math.round(((understanding.counts?.PROFICIENT || 0) / totalUnderstanding) * 100)}%`,
                    }}
                  />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-xs font-medium mb-1">
                  <span className="text-emerald-800 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-600 inline-block"></span>
                    Mastered (Can Explain to Peers)
                  </span>
                  <span className="text-stone-700 font-mono">
                    {understanding.counts?.MASTERED || 0} (
                    {Math.round(((understanding.counts?.MASTERED || 0) / totalUnderstanding) * 100)}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-stone-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-600 rounded-full transition-all"
                    style={{
                      width: `${Math.round(((understanding.counts?.MASTERED || 0) / totalUnderstanding) * 100)}%`,
                    }}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="p-5 bg-white border border-stone-200/80 rounded-lg shadow-sm">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-semibold text-stone-900 text-sm">
                  Curriculum & Stage Demographics
                </h3>
                <p className="text-xs text-stone-500">
                  Enrolled distribution across foundational and grade levels
                </p>
              </div>
            </div>

            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-stone-900 block">Foundational Stage</span>
                  <span className="text-stone-500 text-[11px]">Nursery, LKG, UKG</span>
                </div>
                <span className="text-sm font-bold text-stone-800">
                  {demographics.foundationalCount || 0} students
                </span>
              </div>

              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-stone-900 block">Primary Stage</span>
                  <span className="text-stone-500 text-[11px]">Classes 1 through 5</span>
                </div>
                <span className="text-sm font-bold text-stone-800">
                  {demographics.primaryCount || 0} students
                </span>
              </div>

              <div className="p-3 rounded-lg bg-stone-50 border border-stone-200/70 flex items-center justify-between">
                <div>
                  <span className="font-semibold text-stone-900 block">Middle & Secondary Stage</span>
                  <span className="text-stone-500 text-[11px]">Classes 6 through 10</span>
                </div>
                <span className="text-sm font-bold text-stone-800">
                  {demographics.secondaryCount || 0} students
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white border border-stone-200/80 rounded-lg shadow-sm overflow-hidden">
          <div className="p-4 border-b border-stone-200/70 bg-stone-50/70 flex items-center justify-between">
            <div>
              <h3 className="font-semibold text-stone-900 text-sm">At-Risk Continuity Radar</h3>
              <p className="text-xs text-stone-500">
                Students flagged with recent 'Struggling' ratings requiring focused volunteer handover attention.
              </p>
            </div>
          </div>

          {!analyticsData?.atRiskStudents || analyticsData.atRiskStudents.length === 0 ? (
            <div className="p-6 text-center text-xs text-stone-500">
              No students currently flagged in the struggling remediation tier.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs sm:text-sm">
                <thead className="bg-stone-50 text-stone-600 font-semibold text-xs border-b border-stone-200">
                  <tr>
                    <th className="py-3 px-4">Student</th>
                    <th className="py-3 px-4">Standard & Board</th>
                    <th className="py-3 px-4">Recent Struggle Topic</th>
                    <th className="py-3 px-4 text-right">Handover Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {analyticsData.atRiskStudents.map((s: any) => (
                    <tr key={s.id} className="hover:bg-stone-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <span className="font-medium text-stone-900 block">{s.name}</span>
                        <span className="text-[11px] text-stone-400 font-mono">{s.registrationNumber}</span>
                      </td>
                      <td className="py-3 px-4">
                        <Badge variant="outline" size="sm">
                          {s.gradeLevel} • {s.board}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 text-xs text-rose-800 font-medium">
                        {s.recentStruggle}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <Link to={`/sessions/what-to-teach?studentId=${s.id}`}>
                          <Button variant="outline" size="sm" className="text-xs">
                            View Handover Briefing
                          </Button>
                        </Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
