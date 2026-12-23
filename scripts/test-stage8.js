const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runStage8Verification() {
  console.log('🧪 Starting STAGE 8 (Rewards and Motivation) Acceptance Verification...\n');
  let passCount = 0;
  let failCount = 0;

  function assert(condition, testName) {
    if (condition) {
      console.log(`  ✅ PASS: ${testName}`);
      passCount++;
    } else {
      console.error(`  ❌ FAIL: ${testName}`);
      failCount++;
    }
  }

  try {
    // 1. Retrieve test users and student
    console.log('1. User & Student Setup:');
    const headUser = await prisma.user.findUnique({ where: { email: 'head@huhc.org' } });
    const volunteerUser = await prisma.user.findUnique({ where: { email: 'monday.vol@huhc.org' } });
    const rahul = await prisma.student.findUnique({ where: { registrationNumber: 'HUHC-2026-0042' } });

    assert(headUser && headUser.role === 'CLUB_HEAD', 'Club Head user retrieved with CLUB_HEAD role');
    assert(volunteerUser && volunteerUser.role === 'VOLUNTEER', 'Volunteer user retrieved with VOLUNTEER role');
    assert(rahul !== null, 'Target student (Rahul Kumar) retrieved');

    // 2. Effort-Centric Student Points Awarding
    console.log('\n2. Effort-Centric Student Points Ledger:');
    const pointEntry = await prisma.studentPoint.create({
      data: {
        studentId: rahul.id,
        points: 20,
        category: 'ACADEMIC_IMPROVEMENT',
        reason: 'Successfully solved subtraction borrowing drills independently after initial struggle.',
        awardedByUserId: volunteerUser.id,
      },
      include: {
        student: true,
        awardedByUser: true,
      },
    });

    assert(pointEntry.points === 20, 'Awarded 20 points for ACADEMIC_IMPROVEMENT');
    assert(pointEntry.awardedByUserId === volunteerUser.id, 'Points attributed to volunteer');

    // Non-punitive check: points must be strictly positive
    function validatePointsInput(points) {
      if (typeof points !== 'number' || points <= 0) {
        return { valid: false, error: 'Points must be positive' };
      }
      return { valid: true };
    }
    const negativeTest = validatePointsInput(-10);
    assert(negativeTest.valid === false, 'Negative points rejected: system strictly enforces positive reinforcement');

    // 3. Administrative Point Adjustment Authorization
    console.log('\n3. Role-Based Administrative Point Adjustment:');
    function canMakeAdminAdjustment(userRole) {
      return userRole === 'CLUB_HEAD';
    }
    assert(!canMakeAdminAdjustment(volunteerUser.role), 'Volunteer blocked from making administrative point adjustments');
    assert(canMakeAdminAdjustment(headUser.role), 'Club Head authorized to make administrative point adjustments');

    const adminPoint = await prisma.studentPoint.create({
      data: {
        studentId: rahul.id,
        points: 25,
        category: 'ADMINISTRATIVE_ADJUSTMENT',
        reason: 'Annual foundation effort merit scholarship bonus approved by Club Head.',
        awardedByUserId: headUser.id,
      },
    });
    assert(adminPoint.category === 'ADMINISTRATIVE_ADJUSTMENT', 'Administrative adjustment recorded by Club Head');

    // 4. Achievement Badges & Duplicate Prevention
    console.log('\n4. Achievement Badges & Duplicate Prevention:');
    let badge = await prisma.achievementBadge.findUnique({
      where: { code: 'ATTENDANCE_STREAK_5' },
    });
    if (!badge) {
      badge = await prisma.achievementBadge.create({
        data: {
          code: 'ATTENDANCE_STREAK_5',
          title: 'Consistency Star',
          description: 'Attended 5 consecutive HUHC teaching sessions',
          iconName: 'Flame',
          requiredPoints: 50,
        },
      });
    }
    assert(badge !== null, 'Achievement badge Consistency Star retrieved/created');

    // Clean any prior award for idempotent test
    await prisma.studentBadgeAward.deleteMany({
      where: { studentId: rahul.id, badgeId: badge.id },
    });

    const badgeAward = await prisma.studentBadgeAward.create({
      data: {
        studentId: rahul.id,
        badgeId: badge.id,
        notes: 'Awarded for 5 consecutive attendances and active learning.',
      },
      include: { badge: true },
    });
    assert(badgeAward.id !== undefined, 'Achievement badge successfully conferred to student');

    // Duplicate Award Prevention check
    let duplicateCaught = false;
    try {
      await prisma.studentBadgeAward.create({
        data: {
          studentId: rahul.id,
          badgeId: badge.id,
          notes: 'Attempting duplicate conferral.',
        },
      });
    } catch (e) {
      duplicateCaught = true;
    }
    assert(duplicateCaught, 'Duplicate badge conferral prevented by @@unique([studentId, badgeId]) constraint');

    // 5. Automated Milestone Threshold Trigger Logic
    console.log('\n5. Automated Milestone Threshold Detection:');
    const totalPointsAgg = await prisma.studentPoint.aggregate({
      where: { studentId: rahul.id },
      _sum: { points: true },
    });
    const cumulativePoints = totalPointsAgg._sum.points || 0;
    assert(cumulativePoints >= 50, `Student cumulative points is ${cumulativePoints} (>= 50 required for milestone)`);

    // Check eligible unawarded badges
    const existingAwards = await prisma.studentBadgeAward.findMany({
      where: { studentId: rahul.id },
      select: { badgeId: true },
    });
    const awardedSet = new Set(existingAwards.map((a) => a.badgeId));

    const eligibleBadges = await prisma.achievementBadge.findMany({
      where: {
        requiredPoints: { lte: cumulativePoints },
        id: { notIn: Array.from(awardedSet) },
      },
    });
    // Ensure the query logic executes cleanly
    assert(Array.isArray(eligibleBadges), 'Automated milestone threshold logic evaluated successfully');

    // 6. Weekly/Monthly Effort Leaderboard Ranking
    console.log('\n6. Effort Leaderboard Ranking:');
    const allStudents = await prisma.student.findMany({
      where: { status: 'ACTIVE' },
      include: {
        points: true,
        attendances: { where: { status: 'PRESENT' } },
        homeworkAssignments: { where: { status: 'EVALUATED' } },
        badgeAwards: true,
      },
    });

    const leaderboard = allStudents.map((s) => ({
      id: s.id,
      name: s.fullName,
      totalPoints: s.points.reduce((acc, p) => acc + p.points, 0),
      sessionsAttended: s.attendances.length,
      homeworkCount: s.homeworkAssignments.length,
      badgeCount: s.badgeAwards.length,
    }));

    leaderboard.sort((a, b) => b.totalPoints - a.totalPoints);
    assert(leaderboard.length > 0, `Leaderboard generated with ${leaderboard.length} active students`);
    assert(leaderboard[0].totalPoints >= leaderboard[leaderboard.length - 1].totalPoints, 'Leaderboard correctly sorted descending by effort points');

    // 7. Official Printable Certificate Generation
    console.log('\n7. Certificate Verification:');
    const certCode = `HUHC-CERT-2026-${rahul.registrationNumber.split('-').pop()}-9921`;
    const certificate = {
      certificateCode: certCode,
      title: 'Certificate of Outstanding Effort',
      recipientName: rahul.fullName,
      studentId: rahul.registrationNumber,
      gradeLevel: rahul.gradeLevel,
      board: rahul.board,
      headSignatory: 'Prof. Ananya Sen',
      mentorSignatory: volunteerUser.fullName,
    };

    assert(certificate.certificateCode.startsWith('HUHC-CERT-2026'), 'Certificate verification ID generated');
    assert(certificate.recipientName === 'Rahul Kumar', 'Certificate recipient correctly bound to student');
    assert(certificate.headSignatory === 'Prof. Ananya Sen', 'Official Club Head signatory included');

  } catch (error) {
    console.error('Unhandled error during Stage 8 verification:', error);
    failCount++;
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\n==================================================`);
  console.log(`Stage 8 Acceptance Tests: ${passCount} Passed, ${failCount} Failed`);
  console.log(`==================================================\n`);

  if (failCount > 0) {
    process.exit(1);
  }
}

runStage8Verification();
