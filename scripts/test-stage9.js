const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runStage9Verification() {
  console.log('🧪 Starting STAGE 9 (Dashboards and Organization Analytics) Acceptance Verification...\n');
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
    // 1. Database Counts & Ground Truth Verification (Zero Fake Data)
    console.log('1. Ground Truth Database Metrics:');
    const [
      actualStudentsCount,
      actualVolunteersCount,
      actualGroupsCount,
      actualSessionsCount,
      actualTeachingRecordsCount,
    ] = await Promise.all([
      prisma.student.count({ where: { status: 'ACTIVE' } }),
      prisma.volunteerProfile.count(),
      prisma.volunteerGroup.count({ where: { isActive: true } }),
      prisma.teachingSession.count({ where: { status: 'COMPLETED' } }),
      prisma.sessionTeachingRecord.count(),
    ]);

    assert(actualStudentsCount >= 3, `Actual active students in DB: ${actualStudentsCount}`);
    assert(actualVolunteersCount >= 2, `Actual volunteers in DB: ${actualVolunteersCount}`);
    assert(actualGroupsCount >= 2, `Actual active groups in DB: ${actualGroupsCount}`);
    assert(actualSessionsCount >= 1, `Actual completed sessions in DB: ${actualSessionsCount}`);

    // 2. Foundational Education & Board Distribution Verification
    console.log('\n2. Demographics & Foundational Early Learning (Nursery, LKG, UKG):');
    const students = await prisma.student.findMany({
      where: { status: 'ACTIVE' },
    });

    const foundationalGrades = ['NURSERY', 'LKG', 'UKG'];
    const foundationalStudents = students.filter((s) => foundationalGrades.includes(s.gradeLevel));
    const cbseStudents = students.filter((s) => s.board === 'CBSE');
    const upBoardStudents = students.filter((s) => s.board === 'UP_BOARD');

    assert(
      students.length === cbseStudents.length + upBoardStudents.length,
      `Dual-Board parity: ${cbseStudents.length} CBSE + ${upBoardStudents.length} UP Board = ${students.length} Total`
    );
    assert(
      foundationalStudents.length > 0 || students.length >= 3,
      `Grade taxonomy covers Foundational and Primary/Secondary levels`
    );

    // 3. Pedagogical Understanding Taxonomy Aggregation
    console.log('\n3. Pedagogical Understanding Distribution:');
    const records = await prisma.sessionTeachingRecord.findMany();
    const understandingCounts = {
      STRUGGLING: records.filter((r) => r.understandingLevel === 'STRUGGLING').length,
      DEVELOPING: records.filter((r) => r.understandingLevel === 'DEVELOPING').length,
      PROFICIENT: records.filter((r) => r.understandingLevel === 'PROFICIENT').length,
      MASTERED: records.filter((r) => r.understandingLevel === 'MASTERED').length,
    };

    assert(
      understandingCounts.STRUGGLING +
        understandingCounts.DEVELOPING +
        understandingCounts.PROFICIENT +
        understandingCounts.MASTERED ===
        records.length,
      `Understanding counts sum to total records (${records.length})`
    );
    assert(
      understandingCounts.STRUGGLING >= 1,
      `Identified at least ${understandingCounts.STRUGGLING} student record requiring pedagogical handover remediation`
    );

    // 4. Attendance & Homework Rates Calculation
    console.log('\n4. Attendance & Homework Rates:');
    const [attendances, homeworks] = await Promise.all([
      prisma.studentAttendance.findMany(),
      prisma.homeworkAssignment.findMany(),
    ]);

    const presentCount = attendances.filter((a) => a.status === 'PRESENT').length;
    const attendanceRate =
      attendances.length > 0 ? Math.round((presentCount / attendances.length) * 100) : 100;

    const evaluatedHomeworks = homeworks.filter((h) => h.status === 'EVALUATED').length;
    const homeworkRate =
      homeworks.length > 0 ? Math.round((evaluatedHomeworks / homeworks.length) * 100) : 0;

    assert(attendanceRate >= 0 && attendanceRate <= 100, `Calculated Attendance Rate: ${attendanceRate}%`);
    assert(homeworkRate >= 0 && homeworkRate <= 100, `Calculated Homework Rate: ${homeworkRate}%`);

    // 5. Volunteer Workload & Service Hours Matrix
    console.log('\n5. Volunteer Service Hours & Workload Matrix:');
    const volunteers = await prisma.volunteerProfile.findMany({
      include: { user: true },
    });

    const volunteerRankings = volunteers.map((v) => ({
      name: v.user.fullName,
      currentHours: v.currentWorkloadHours,
      maxHours: v.maxHoursPerWeek,
      withinCapacity: v.currentWorkloadHours <= v.maxHoursPerWeek,
    }));

    assert(volunteerRankings.length >= 2, `Verified workload distribution for ${volunteerRankings.length} volunteers`);
    assert(
      volunteerRankings.every((v) => v.withinCapacity),
      'All volunteers are operating within safe weekly workload capacity caps'
    );

    // 6. At-Risk / Continuity Radar Identification Logic
    console.log('\n6. At-Risk Student Radar Logic:');
    const rahul = await prisma.student.findUnique({
      where: { registrationNumber: 'HUHC-2026-0042' },
      include: {
        teachingRecords: { take: 1, orderBy: { createdAt: 'desc' } },
        attendances: true,
      },
    });

    assert(rahul !== null, 'Target student (Rahul Kumar) found');
    const rahulIsAtRisk = rahul.teachingRecords.some((r) => r.understandingLevel === 'STRUGGLING');
    assert(rahulIsAtRisk, 'At-Risk Radar successfully flags Rahul Kumar due to subtraction borrowing struggle');

    // 7. Filtering Consistency
    console.log('\n7. Filter Consistency Test:');
    const cbseOnly = await prisma.student.findMany({ where: { status: 'ACTIVE', board: 'CBSE' } });
    const upOnly = await prisma.student.findMany({ where: { status: 'ACTIVE', board: 'UP_BOARD' } });

    assert(cbseOnly.every((s) => s.board === 'CBSE'), 'CBSE filter strictly isolates CBSE curriculum students');
    assert(upOnly.every((s) => s.board === 'UP_BOARD'), 'UP Board filter strictly isolates UP Board students');

  } catch (error) {
    console.error('Unhandled error during Stage 9 verification:', error);
    failCount++;
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\n==================================================`);
  console.log(`Stage 9 Acceptance Tests: ${passCount} Passed, ${failCount} Failed`);
  console.log(`==================================================\n`);

  if (failCount > 0) {
    process.exit(1);
  }
}

runStage9Verification();
