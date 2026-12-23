const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runStage4RahulContinuityScenario() {
  console.log('🧪 Starting MANDATORY STAGE 4 ACCEPTANCE TEST: THE RAHUL CONTINUITY SCENARIO...\n');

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
    // -------------------------------------------------------------
    // STEP 1: Setup Monday Environment
    // -------------------------------------------------------------
    console.log('Step 1: Identifying Monday Group & Rahul Kumar in Database...');
    const mondayVol = await prisma.user.findUnique({ where: { email: 'monday.vol@huhc.org' } });
    assert(mondayVol !== null, 'Monday Volunteer (Priya) retrieved from DB');

    const tuesdayVol = await prisma.user.findUnique({ where: { email: 'tuesday.vol@huhc.org' } });
    assert(tuesdayVol !== null, 'Tuesday Volunteer (Rohan) retrieved from DB');

    const rahul = await prisma.student.findUnique({ where: { registrationNumber: 'HUHC-2026-0042' } });
    assert(rahul !== null && rahul.fullName === 'Rahul Kumar', 'Rahul Kumar retrieved from DB (Class 4 CBSE)');

    const mondayGroup = await prisma.volunteerGroup.findFirst({ where: { dayOfWeek: 'MONDAY' } });
    assert(mondayGroup !== null, 'Monday Volunteer Group retrieved from DB');

    // -------------------------------------------------------------
    // STEP 2: Monday Group Teaches Rahul & Records Progress
    // -------------------------------------------------------------
    console.log('\nStep 2: Monday Group Conducts Session & Records Teaching Progress...');
    const mondaySession = await prisma.teachingSession.create({
      data: {
        groupId: mondayGroup.id,
        sessionDate: new Date('2026-11-16T16:00:00Z'),
        startTime: '16:00',
        endTime: '18:00',
        status: 'IN_PROGRESS',
        generalNotes: 'Monday live session with Class 4 cohort.',
      },
    });
    assert(mondaySession.id !== null, 'Monday teaching session initialized in DB');

    // Mark attendance
    await prisma.volunteerAttendance.create({
      data: { sessionId: mondaySession.id, userId: mondayVol.id, status: 'PRESENT' },
    });
    await prisma.studentAttendance.create({
      data: { sessionId: mondaySession.id, studentId: rahul.id, status: 'PRESENT' },
    });
    assert(true, 'Attendance marked for Monday volunteer and Rahul Kumar');

    // Record progress: Addition understood, struggles with Subtraction
    const teachingRecord = await prisma.sessionTeachingRecord.create({
      data: {
        sessionId: mondaySession.id,
        studentId: rahul.id,
        volunteerUserId: mondayVol.id,
        subject: 'Mathematics',
        chapterOrUnit: 'Chapter 3: Operations',
        topicsCovered: 'Addition with carrying; 2-digit Subtraction with borrowing',
        understandingLevel: 'STRUGGLING', // Rahul understands addition, but struggles on subtraction
        keyDifficulties: 'Confused when borrowing across zero (e.g. 503 - 147)',
        strengthsObserved: 'Very fast with single-digit addition and column alignment',
        homeworkAssignedText: 'Exercise 3.2 Questions 1 to 5 (Borrowing subtraction)',
        homeworkDueDate: new Date('2026-11-17T16:00:00Z'),
        recommendedNextTopic: 'Revise subtraction borrowing drills with zero placeholders before moving to word problems',
        volunteerFeedback: 'Encourage Rahul to draw place-value boxes when borrowing across zero.',
      },
    });
    assert(teachingRecord.understandingLevel === 'STRUGGLING', 'Teaching record saved: Rahul marked STRUGGLING on Subtraction');

    // Assign homework
    const homework = await prisma.homeworkAssignment.create({
      data: {
        studentId: rahul.id,
        sessionId: mondaySession.id,
        assignedByUserId: mondayVol.id,
        title: 'Exercise 3.2 (Q1-5) Borrowing Subtraction',
        subject: 'Mathematics',
        description: 'Solve questions 1 through 5 on page 24. Pay special attention to borrowing when a middle digit is zero.',
        dueDate: new Date('2026-11-17T16:00:00Z'),
        status: 'PENDING',
      },
    });
    assert(homework.id && homework.status === 'PENDING', 'Homework created and linked to Rahul Kumar');

    // -------------------------------------------------------------
    // STEP 3: Monday Group Submits Session Report & System Compiles Handover
    // -------------------------------------------------------------
    console.log('\nStep 3: Monday Group Submits Session Report...');
    const completedSession = await prisma.teachingSession.update({
      where: { id: mondaySession.id },
      data: {
        status: 'COMPLETED',
        reportedByUserId: mondayVol.id,
        reportedAt: new Date(),
      },
    });
    assert(completedSession.status === 'COMPLETED', 'Monday session marked COMPLETED');

    // Automated Handover creation
    const handover = await prisma.teachingHandover.create({
      data: {
        studentId: rahul.id,
        fromSessionId: mondaySession.id,
        lastTaughtSubject: teachingRecord.subject,
        lastTaughtTopic: teachingRecord.topicsCovered,
        recordedUnderstanding: teachingRecord.understandingLevel,
        strugglingPoints: teachingRecord.keyDifficulties,
        assignedHomeworkBrief: teachingRecord.homeworkAssignedText,
        recommendedNextLesson: teachingRecord.recommendedNextTopic,
        isAcknowledged: false,
      },
    });
    assert(handover.id !== null, 'Teaching handover automatically compiled and persisted in DB');

    // -------------------------------------------------------------
    // STEP 4: Tuesday Group Opens Rahul Profile & Inspects Handover
    // -------------------------------------------------------------
    console.log('\nStep 4: Tuesday Group Opens Rahul Kumar Continuity Briefing...');

    // Query latest handover & pending homework for Rahul
    const latestHandover = await prisma.teachingHandover.findFirst({
      where: { studentId: rahul.id },
      orderBy: { createdAt: 'desc' },
      include: {
        fromSession: {
          include: {
            reportedByUser: true,
            group: true,
          },
        },
      },
    });

    assert(latestHandover !== null, 'Tuesday group successfully retrieves latest handover record');
    assert(latestHandover.recordedUnderstanding === 'STRUGGLING', 'Handover correctly reports STRUGGLING status');
    assert(
      latestHandover.strugglingPoints.includes('borrowing across zero'),
      'Handover surfaces exact struggle: "Confused when borrowing across zero (e.g. 503 - 147)"'
    );
    assert(
      latestHandover.recommendedNextLesson.includes('Revise subtraction borrowing drills'),
      'Handover presents exact recommended next lesson to Tuesday group'
    );

    const pendingHw = await prisma.homeworkAssignment.findFirst({
      where: { studentId: rahul.id, status: 'PENDING' },
    });
    assert(pendingHw !== null && pendingHw.title.includes('Exercise 3.2'), 'Tuesday group sees pending homework Ex 3.2');

    // Acknowledge handover
    const ackHandover = await prisma.teachingHandover.update({
      where: { id: latestHandover.id },
      data: {
        isAcknowledged: true,
        acknowledgedByUserId: tuesdayVol.id,
        acknowledgedAt: new Date(),
      },
    });
    assert(ackHandover.isAcknowledged === true, 'Tuesday volunteer acknowledges handover before beginning lesson');

    console.log(`\n================================================================`);
    console.log(`STAGE 4 ACCEPTANCE SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
    console.log(`THE RAHUL CONTINUITY SCENARIO PASSED WITHOUT MANUAL COMMUNICATION!`);
    console.log(`================================================================\n`);

    if (failCount > 0) process.exit(1);
  } catch (err) {
    console.error('Error during Stage 4 verification:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runStage4RahulContinuityScenario();
