import { Router } from 'express';
import db from '../lib/db';
import { requireAuth } from '../middleware/authMiddleware';

const router = Router();

router.get('/points', requireAuth, async (req, res) => {
  try {
    const studentId = String(req.query.studentId || '').trim();
    const category = String(req.query.category || '').trim();
    const limit = parseInt(String(req.query.limit || '50'), 10);

    const whereClause: Record<string, unknown> = {};
    if (studentId) whereClause.studentId = studentId;
    if (category && category !== 'ALL') whereClause.category = category;

    const [points, totalAgg, categoriesAgg] = await Promise.all([
      db.studentPoint.findMany({
        where: whereClause,
        include: { student: true, awardedByUser: true },
        orderBy: { awardedAt: 'desc' },
        take: limit,
      }),
      studentId
        ? db.studentPoint.aggregate({
            where: { studentId },
            _sum: { points: true },
          })
        : null,
      studentId
        ? db.studentPoint.groupBy({
            by: ['category'],
            where: { studentId },
            _sum: { points: true },
            _count: { id: true },
          })
        : null,
    ]);

    return res.json({
      points,
      totalPoints: totalAgg?._sum.points || 0,
      categoryBreakdown: categoriesAgg || [],
    });
  } catch (error) {
    console.error('Error fetching student points:', error);
    return res.status(500).json({ error: 'Failed to fetch points' });
  }
});

router.post('/points', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { studentId, points, category, reason } = req.body || {};

    if (!studentId || !points || !category || !reason) {
      return res.status(400).json({
        error: 'studentId, points, category, and reason are required',
      });
    }

    const numericPoints = parseInt(String(points), 10);
    if (isNaN(numericPoints) || numericPoints <= 0) {
      return res.status(400).json({
        error: 'Points must be a positive number. HUHC rewards are strictly non-punitive.',
      });
    }

    if (category === 'ADMINISTRATIVE_ADJUSTMENT' && user.role !== 'CLUB_HEAD') {
      return res.status(403).json({
        error: 'Only Club Heads can award administrative point adjustments',
      });
    }

    const student = await db.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const pointRecord = await db.studentPoint.create({
      data: {
        studentId,
        points: numericPoints,
        category,
        reason: String(reason).trim(),
        awardedByUserId: user.id,
      },
      include: { student: true, awardedByUser: true },
    });

    const totalPointsAgg = await db.studentPoint.aggregate({
      where: { studentId },
      _sum: { points: true },
    });
    const cumulativePoints = totalPointsAgg._sum.points || 0;

    const existingAwards = await db.studentBadgeAward.findMany({
      where: { studentId },
      select: { badgeId: true },
    });
    const awardedBadgeIds = new Set(existingAwards.map((a) => a.badgeId));

    const eligibleBadges = await db.achievementBadge.findMany({
      where: {
        requiredPoints: { lte: cumulativePoints },
        id: { notIn: Array.from(awardedBadgeIds) },
      },
    });

    const newBadgesAwarded = [];
    for (const badge of eligibleBadges) {
      const award = await db.studentBadgeAward.create({
        data: {
          studentId,
          badgeId: badge.id,
          notes: `Automated milestone: reached ${cumulativePoints} cumulative effort points.`,
        },
        include: { badge: true },
      });
      newBadgesAwarded.push(award);
    }

    return res.status(201).json({
      success: true,
      point: pointRecord,
      cumulativePoints,
      newBadgesAwarded,
    });
  } catch (error) {
    console.error('Error awarding student points:', error);
    return res.status(500).json({ error: 'Failed to award points' });
  }
});

router.get('/badges', requireAuth, async (req, res) => {
  try {
    const studentId = String(req.query.studentId || '').trim();

    const badges = await db.achievementBadge.findMany({
      include: {
        _count: { select: { awards: true } },
      },
      orderBy: { requiredPoints: 'asc' },
    });

    const studentAwards: Record<string, { awardedAt: Date }> = {};
    let studentPoints = 0;

    if (studentId) {
      const [awards, pointsAgg] = await Promise.all([
        db.studentBadgeAward.findMany({
          where: { studentId },
          include: { badge: true },
        }),
        db.studentPoint.aggregate({
          where: { studentId },
          _sum: { points: true },
        }),
      ]);

      studentPoints = pointsAgg._sum.points || 0;
      awards.forEach((award) => {
        studentAwards[award.badgeId] = award;
      });
    }

    const mappedBadges = badges.map((badge) => {
      const isEarned = Boolean(studentAwards[badge.id]);
      const progressPercent = Math.min(
        100,
        badge.requiredPoints > 0 ? Math.round((studentPoints / badge.requiredPoints) * 100) : 100
      );

      return {
        ...badge,
        recipientCount: badge._count.awards,
        isEarned,
        earnedAt: studentAwards[badge.id]?.awardedAt || null,
        progressPercent,
      };
    });

    return res.json({ badges: mappedBadges, studentPoints });
  } catch (error) {
    console.error('Error fetching achievement badges:', error);
    return res.status(500).json({ error: 'Failed to fetch badges' });
  }
});

router.post('/badges', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const { studentId, badgeId, notes } = req.body || {};

    if (!studentId || !badgeId) {
      return res.status(400).json({ error: 'studentId and badgeId are required' });
    }

    const student = await db.student.findUnique({ where: { id: studentId } });
    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const badge = await db.achievementBadge.findUnique({ where: { id: badgeId } });
    if (!badge) {
      return res.status(404).json({ error: 'Badge not found' });
    }

    const existingAward = await db.studentBadgeAward.findUnique({
      where: { studentId_badgeId: { studentId, badgeId } },
    });

    if (existingAward) {
      return res.status(409).json({
        error: 'Duplicate award prevented: student has already earned this badge.',
        existingAward,
      });
    }

    const award = await db.studentBadgeAward.create({
      data: {
        studentId,
        badgeId,
        notes: notes?.trim() || `Conferred by ${user.fullName}`,
      },
      include: { badge: true, student: true },
    });

    return res.status(201).json({
      success: true,
      message: `Badge "${badge.title}" successfully conferred to ${student.fullName}!`,
      award,
    });
  } catch (error) {
    console.error('Error awarding achievement badge:', error);
    return res.status(500).json({ error: 'Failed to award badge' });
  }
});

router.get('/leaderboard', requireAuth, async (req, res) => {
  try {
    const timeframe = String(req.query.timeframe || 'ALL_TIME');
    const gradeLevel = String(req.query.gradeLevel || 'ALL');
    const board = String(req.query.board || 'ALL');

    let startDate: Date | undefined;
    const now = new Date();
    if (timeframe === 'WEEKLY') {
      startDate = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    } else if (timeframe === 'MONTHLY') {
      startDate = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
    }

    const studentWhere: Record<string, unknown> = { status: 'ACTIVE' };
    if (gradeLevel !== 'ALL') studentWhere.gradeLevel = gradeLevel;
    if (board !== 'ALL') studentWhere.board = board;

    const students = await db.student.findMany({
      where: studentWhere,
      include: {
        points: {
          where: startDate ? { awardedAt: { gte: startDate } } : undefined,
          select: { points: true, category: true, awardedAt: true },
        },
        badgeAwards: { include: { badge: true } },
        attendances: {
          where: {
            status: 'PRESENT',
            ...(startDate ? { session: { sessionDate: { gte: startDate } } } : {}),
          },
          select: { id: true },
        },
        homeworkAssignments: {
          where: {
            status: 'EVALUATED',
            ...(startDate ? { evaluatedAt: { gte: startDate } } : {}),
          },
          select: { id: true },
        },
      },
    });

    const leaderboardEntries = students.map((s) => {
      const totalPoints = s.points.reduce((acc, p) => acc + p.points, 0);
      const categories: Record<string, number> = {};
      s.points.forEach((p) => {
        categories[p.category] = (categories[p.category] || 0) + p.points;
      });

      let topCategory = 'Effort & Learning';
      let topCategoryMax = 0;
      Object.entries(categories).forEach(([cat, pts]) => {
        if (pts > topCategoryMax) {
          topCategoryMax = pts;
          topCategory = cat.replace(/_/g, ' ');
        }
      });

      return {
        id: s.id,
        fullName: s.fullName,
        registrationNumber: s.registrationNumber,
        gradeLevel: s.gradeLevel,
        schoolBoard: s.board,
        schoolName: s.schoolName,
        totalPoints,
        attendanceCount: s.attendances.length,
        homeworkCompletedCount: s.homeworkAssignments.length,
        badgeCount: s.badgeAwards.length,
        badges: s.badgeAwards.map((a) => ({
          id: a.badge.id,
          title: a.badge.title,
          iconName: a.badge.iconName,
        })),
        topCategory,
      };
    });

    leaderboardEntries.sort((a, b) => {
      if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
      if (b.attendanceCount !== a.attendanceCount) return b.attendanceCount - a.attendanceCount;
      return b.homeworkCompletedCount - a.homeworkCompletedCount;
    });

    const rankedList = leaderboardEntries.map((entry, index) => ({
      rank: index + 1,
      ...entry,
    }));

    return res.json({
      timeframe,
      gradeLevel,
      board,
      totalParticipants: rankedList.length,
      leaderboard: rankedList,
    });
  } catch (error) {
    console.error('Error generating effort leaderboard:', error);
    return res.status(500).json({ error: 'Failed to generate leaderboard' });
  }
});

router.get('/certificates', requireAuth, async (req, res) => {
  try {
    const user = req.user!;
    const studentId = String(req.query.studentId || '').trim();
    const certificateType = String(req.query.type || 'EFFORT_EXCELLENCE');

    if (!studentId) {
      return res.status(400).json({ error: 'studentId query param is required' });
    }

    const student = await db.student.findUnique({
      where: { id: studentId },
      include: {
        points: true,
        badgeAwards: { include: { badge: true } },
        attendances: { where: { status: 'PRESENT' } },
      },
    });

    if (!student) {
      return res.status(404).json({ error: 'Student not found' });
    }

    const totalPoints = student.points.reduce((acc, p) => acc + p.points, 0);
    const sessionsAttended = student.attendances.length;
    const badgeNames = student.badgeAwards.map((b) => b.badge.title).join(', ');

    const typeConfigs: Record<
      string,
      { title: string; subtitle: string; citation: string; badgeLabel: string }
    > = {
      EFFORT_EXCELLENCE: {
        title: 'Certificate of Outstanding Effort',
        subtitle: 'In Recognition of Diligence, Learning Curiosity & Continuous Growth',
        citation: `This certificate is proudly awarded to ${student.fullName} for demonstrating extraordinary persistence, positive classroom engagement, and earning ${totalPoints} effort points in the HUHC community educational program.`,
        badgeLabel: 'Excellence in Effort',
      },
      CONSISTENCY_STAR: {
        title: 'Certificate of Consistent Attendance & Commitment',
        subtitle: 'For Reliability, Punctuality & Dedication to Learning',
        citation: `Presented to ${student.fullName} for exemplary attendance (${sessionsAttended} sessions completed) and unwavering dedication to after-school tutoring.`,
        badgeLabel: 'Consistency Star',
      },
      ACADEMIC_GROWTH: {
        title: 'Certificate of Academic Breakthrough & Growth',
        subtitle: 'For Overcoming Foundational Challenges with Courage',
        citation: `Awarded to ${student.fullName} for conquering difficult concepts, mastering new skills, and proving that persistent effort turns challenges into triumphs.`,
        badgeLabel: 'Growth Champion',
      },
      FOUNDATIONAL_HONOR: {
        title: 'Foundational Early Learning Honor',
        subtitle: 'For Active Curiosity and Foundational Literacy / Numeracy',
        citation: `Conferred upon ${student.fullName} for outstanding participation, joy in discovery, and rapid progress in foundational early learning competencies.`,
        badgeLabel: 'Foundational Scholar',
      },
    };

    const config = typeConfigs[certificateType] || typeConfigs.EFFORT_EXCELLENCE;
    const certCode = `HUHC-CERT-${new Date().getFullYear()}-${student.registrationNumber.split('-').pop()}-${Math.floor(1000 + Math.random() * 9000)}`;

    const certificate = {
      certificateCode: certCode,
      title: config.title,
      subtitle: config.subtitle,
      citation: config.citation,
      badgeLabel: config.badgeLabel,
      recipient: {
        id: student.id,
        name: student.fullName,
        registrationNumber: student.registrationNumber,
        gradeLevel: student.gradeLevel.replace(/_/g, ' '),
        board: student.board,
        schoolName: student.schoolName,
        totalPoints,
        sessionsAttended,
        badgesEarned: student.badgeAwards.length,
        badgeList: badgeNames || 'Emerging Scholar',
      },
      issuingOrganization: 'HUHC — Habitat / Hope / University / Help Club',
      issueDate: new Date().toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }),
      headSignatory: 'Prof. Ananya Sen',
      headDesignation: 'Faculty Advisor & Club Head, HUHC',
      mentorSignatory: user.fullName,
      mentorDesignation: `${user.role === 'CLUB_HEAD' ? 'Executive Director' : 'Teaching Mentor'}, HUHC`,
    };

    return res.json({ certificate });
  } catch (error) {
    console.error('Error generating certificate:', error);
    return res.status(500).json({ error: 'Failed to generate certificate' });
  }
});

export default router;
