import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const board = String(req.query.board || 'ALL');
    const gradeLevel = String(req.query.gradeLevel || 'ALL');

    const studentWhere: Record<string, unknown> = { status: 'ACTIVE' };
    if (board !== 'ALL') studentWhere.board = board;
    if (gradeLevel !== 'ALL') studentWhere.gradeLevel = gradeLevel;

    const [
      students,
      volunteers,
      groups,
      sessions,
      teachingRecords,
      attendances,
      homeworks,
      assessmentResults,
      behaviourObservations,
      openIncidentsCount,
    ] = await Promise.all([
      db.student.findMany({
        where: studentWhere,
        include: {
          points: true,
          attendances: true,
          teachingRecords: { take: 3, orderBy: { createdAt: 'desc' } },
          homeworkAssignments: true,
        },
      }),
      db.volunteerProfile.findMany({ include: { user: true } }),
      db.volunteerGroup.findMany({
        where: { isActive: true },
        include: {
          memberships: { include: { user: true } },
          sessions: true,
          studentLinks: true,
        },
      }),
      db.teachingSession.findMany({
        include: {
          group: true,
          studentAttendances: true,
          volunteerAttendances: true,
          teachingRecords: true,
        },
      }),
      db.sessionTeachingRecord.findMany({ include: { student: true } }),
      db.studentAttendance.findMany(),
      db.homeworkAssignment.findMany(),
      db.studentAssessmentResult.findMany({
        include: { assessment: true, student: true },
      }),
      db.behaviourObservation.findMany(),
      user.role === 'CLUB_HEAD'
        ? db.confidentialIncidentReport.count({ where: { resolutionStatus: 'OPEN' } })
        : Promise.resolve(0),
    ]);

    const totalStudents = students.length;
    const cbseStudentsCount = students.filter((s) => s.board === 'CBSE').length;
    const upBoardStudentsCount = students.filter((s) => s.board === 'UP_BOARD').length;

    const gradeCounts: Record<string, number> = {};
    const foundationalGrades = ['NURSERY', 'LKG', 'UKG'];
    let foundationalCount = 0;
    let primaryCount = 0;
    let middleCount = 0;
    let secondaryCount = 0;

    students.forEach((s) => {
      gradeCounts[s.gradeLevel] = (gradeCounts[s.gradeLevel] || 0) + 1;
      if (foundationalGrades.includes(s.gradeLevel)) foundationalCount++;
      else if (['CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4', 'CLASS_5'].includes(s.gradeLevel)) primaryCount++;
      else if (['CLASS_6', 'CLASS_7', 'CLASS_8'].includes(s.gradeLevel)) middleCount++;
      else secondaryCount++;
    });

    const totalAttendanceMarks = attendances.length;
    const presentAttendanceMarks = attendances.filter((a) => a.status === 'PRESENT').length;
    const attendanceRate =
      totalAttendanceMarks > 0 ? Math.round((presentAttendanceMarks / totalAttendanceMarks) * 100) : 100;

    const totalHomeworks = homeworks.length;
    const evaluatedHomeworks = homeworks.filter((h) => h.status === 'EVALUATED').length;
    const pendingHomeworks = homeworks.filter((h) => h.status === 'PENDING').length;
    const homeworkCompletionRate =
      totalHomeworks > 0 ? Math.round((evaluatedHomeworks / totalHomeworks) * 100) : 0;

    const filteredRecords =
      board === 'ALL' && gradeLevel === 'ALL'
        ? teachingRecords
        : teachingRecords.filter((r) => {
            if (board !== 'ALL' && r.student.board !== board) return false;
            if (gradeLevel !== 'ALL' && r.student.gradeLevel !== gradeLevel) return false;
            return true;
          });

    const understandingCounts = {
      STRUGGLING: 0,
      DEVELOPING: 0,
      PROFICIENT: 0,
      MASTERED: 0,
    };

    filteredRecords.forEach((r) => {
      if (r.understandingLevel in understandingCounts) {
        understandingCounts[r.understandingLevel as keyof typeof understandingCounts]++;
      }
    });

    const totalRecords = filteredRecords.length;
    const masteryRate =
      totalRecords > 0
        ? Math.round(
            ((understandingCounts.PROFICIENT + understandingCounts.MASTERED) / totalRecords) * 100
          )
        : 0;

    const subjectScores: Record<string, { totalPercent: number; count: number }> = {};
    assessmentResults.forEach((res) => {
      const subj = res.assessment.subject;
      if (!subjectScores[subj]) subjectScores[subj] = { totalPercent: 0, count: 0 };
      subjectScores[subj].totalPercent += res.percentage;
      subjectScores[subj].count += 1;
    });

    const subjectAverages = Object.entries(subjectScores).map(([subject, data]) => ({
      subject,
      averagePercentage: Math.round(data.totalPercent / data.count),
      evaluationsCount: data.count,
    }));

    const completedSessions = sessions.filter((s) => s.status === 'COMPLETED').length;
    const estimatedHoursDelivered = completedSessions * 2;

    const volunteerRankings = volunteers.map((v) => {
      const userSessions = sessions.filter(
        (s) => s.reportedByUserId === v.userId || s.volunteerAttendances.some((va) => va.userId === v.userId)
      ).length;

      return {
        id: v.userId,
        name: v.user.fullName,
        email: v.user.email,
        department: v.department,
        academicYear: v.academicYear,
        maxHours: v.maxHoursPerWeek,
        currentHours: v.currentWorkloadHours,
        sessionsCount: userSessions,
        hoursDelivered: userSessions * 2,
        subjects: JSON.parse(v.teachingSubjects || '[]'),
      };
    });

    volunteerRankings.sort((a, b) => b.hoursDelivered - a.hoursDelivered);

    const groupSummaries = groups.map((g) => ({
      id: g.id,
      name: g.name,
      dayOfWeek: g.dayOfWeek,
      timeSlot: `${g.timeSlotStart} - ${g.timeSlotEnd}`,
      volunteersCount: g.memberships.length,
      studentsCount: g.studentLinks.length,
      sessionsHeld: g.sessions.length,
    }));

    const atRiskStudents = students
      .filter((s) => {
        const hasRecentStruggle = s.teachingRecords.some((r) => r.understandingLevel === 'STRUGGLING');
        const totalAtt = s.attendances.length;
        const absentCount = s.attendances.filter((a) => a.status === 'ABSENT').length;
        const lowAttendance = totalAtt > 2 && absentCount / totalAtt > 0.4;
        return hasRecentStruggle || lowAttendance;
      })
      .map((s) => ({
        id: s.id,
        name: s.fullName,
        registrationNumber: s.registrationNumber,
        gradeLevel: s.gradeLevel,
        board: s.board,
        recentStruggle: s.teachingRecords[0]?.keyDifficulties || 'Needs concept reinforcement',
        attendanceRecord: `${s.attendances.filter((a) => a.status === 'PRESENT').length}/${s.attendances.length} sessions`,
      }));

    const positiveObservationsCount = behaviourObservations.filter(
      (b) => b.observationType === 'POSITIVE' || b.observationType === 'PEER_COOPERATION'
    ).length;
    const challengesCount = behaviourObservations.filter((b) => b.observationType === 'DISRUPTION').length;

    return res.json({
      summary: {
        totalStudents,
        cbseStudentsCount,
        upBoardStudentsCount,
        totalVolunteers: volunteers.length,
        totalGroups: groups.length,
        completedSessions,
        estimatedHoursDelivered,
        attendanceRate,
        homeworkCompletionRate,
        pendingHomeworks,
        masteryRate,
        openIncidentsCount,
      },
      demographics: {
        foundationalCount,
        primaryCount,
        middleCount,
        secondaryCount,
        gradeCounts,
      },
      understandingDistribution: {
        counts: understandingCounts,
        total: totalRecords,
      },
      subjectAverages,
      volunteerRankings,
      groupSummaries,
      atRiskStudents,
      behaviourDynamics: {
        positiveCount: positiveObservationsCount,
        challengesCount,
        total: behaviourObservations.length,
      },
    });
  } catch (error) {
    console.error('Error compiling analytics:', error);
    return res.status(500).json({ error: 'Failed to compile analytics' });
  }
});

export default router;
