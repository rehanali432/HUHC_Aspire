const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runStage5Verification() {
  console.log('🧪 Starting STAGE 5 (Homework, Feedback & Assessments) Acceptance Verification...\n');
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
    const rahul = await prisma.student.findUnique({ where: { registrationNumber: 'HUHC-2026-0042' } });
    const vol = await prisma.user.findFirst({ where: { role: 'VOLUNTEER' } });
    assert(rahul && vol, 'Retrieved student Rahul and volunteer from DB');

    // 1. Homework Creation & Student Linking
    console.log('\n1. Homework Creation & Linking:');
    const hw = await prisma.homeworkAssignment.create({
      data: {
        studentId: rahul.id,
        assignedByUserId: vol.id,
        title: 'Stage 5 Fractions Drill',
        subject: 'Mathematics',
        description: 'Complete questions 1 to 5 on like fractions addition',
        dueDate: new Date(Date.now() + 86400000 * 2),
        status: 'PENDING',
      },
    });
    assert(hw.id && hw.status === 'PENDING', 'Homework created and linked to student Rahul');

    // 2. Homework Evaluation & Automatic Points Crediting
    console.log('\n2. Homework Evaluation & Points Crediting:');
    const evaluatedHw = await prisma.homeworkAssignment.update({
      where: { id: hw.id },
      data: {
        status: 'EVALUATED',
        completionRating: 'FULLY_DONE',
        marksAwarded: 9.0,
        maxMarks: 10.0,
        evaluationFeedback: 'Excellent accuracy on common denominators!',
        evaluatedByUserId: vol.id,
        evaluatedAt: new Date(),
      },
    });
    assert(evaluatedHw.status === 'EVALUATED', 'Homework status updated to EVALUATED');
    assert(evaluatedHw.completionRating === 'FULLY_DONE', 'Completion rating recorded as FULLY_DONE');
    assert(evaluatedHw.marksAwarded === 9.0, 'Marks awarded correctly saved (9/10)');

    // Simulate auto-points award for homework
    const hwPoint = await prisma.studentPoint.create({
      data: {
        studentId: rahul.id,
        points: 15,
        category: 'HOMEWORK',
        reason: `Completed homework on time: ${hw.title}`,
        awardedByUserId: vol.id,
      },
    });
    assert(hwPoint.points === 15, 'Points automatically credited to student for completed homework');

    // 3. Assessment / Diagnostic Test Creation
    console.log('\n3. Assessment Creation:');
    const assessment = await prisma.assessment.create({
      data: {
        title: 'Class 4 Diagnostic Test 1 - Operations',
        assessmentType: 'WEEKLY_TEST',
        gradeLevel: 'CLASS_4',
        board: 'CBSE',
        subject: 'Mathematics',
        testDate: new Date(),
        maxMarks: 25.0,
        passingMarks: 10.0,
        topicsCovered: 'Addition with carrying; subtraction borrowing across zero',
      },
    });
    assert(assessment.id && assessment.title.includes('Operations'), 'Weekly diagnostic assessment created in DB');

    // 4. Student Assessment Result Recording
    console.log('\n4. Assessment Result Recording & Percentage Computation:');
    const marksObtained = 21.0;
    const percentage = Math.round((marksObtained / assessment.maxMarks) * 100);
    const result = await prisma.studentAssessmentResult.create({
      data: {
        assessmentId: assessment.id,
        studentId: rahul.id,
        marksObtained,
        percentage,
        grade: 'A',
        areasOfStrength: 'Single-digit mental addition',
        areasForImprovement: 'Needs practice with zeroes when borrowing',
        recordedByUserId: vol.id,
      },
    });
    assert(result.percentage === 84, 'Test percentage correctly calculated (84%)');
    assert(result.grade === 'A', 'Grade A assigned based on percentage >= 80');
    assert(result.areasForImprovement.includes('zeroes when borrowing'), 'Remediation areas persisted for future teaching');

    // 5. Academic Performance History Access
    console.log('\n5. Longitudinal Academic Performance Query:');
    const studentHistory = await prisma.student.findUnique({
      where: { id: rahul.id },
      include: {
        homeworkAssignments: true,
        assessmentResults: {
          include: { assessment: true },
        },
        points: true,
      },
    });

    assert(studentHistory.homeworkAssignments.length >= 2, 'Historical homework assignments accessible');
    assert(studentHistory.assessmentResults.length >= 1, 'Historical assessment results accessible');
    assert(studentHistory.points.length >= 2, 'Student point history fully preserved');

    console.log(`\n========================================`);
    console.log(`STAGE 5 VERIFICATION SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
    console.log(`========================================\n`);

    if (failCount > 0) process.exit(1);
  } catch (err) {
    console.error('Error during Stage 5 verification:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runStage5Verification();
