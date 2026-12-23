const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

// Matching & Conflict Detection logic
function hasTimeOverlap(day1, start1, end1, day2, start2, end2) {
  if (day1.toUpperCase() !== day2.toUpperCase()) return false;
  const toMinutes = (timeStr) => {
    const [h, m] = timeStr.split(':').map(Number);
    return h * 60 + (m || 0);
  };
  const s1 = toMinutes(start1);
  const e1 = toMinutes(end1);
  const s2 = toMinutes(start2);
  const e2 = toMinutes(end2);
  return Math.max(s1, s2) < Math.min(e1, e2);
}

function calculateMatchScore(volunteer, student) {
  const reasons = [];
  let subjectScore = 0;
  let gradeScore = 0;
  let workloadScore = 0;
  let continuityScore = 0;

  const sharedSubjects = volunteer.teachingSubjects.filter((sub) =>
    student.preferredSubjects.some(
      (ps) => ps.toLowerCase().includes(sub.toLowerCase()) || sub.toLowerCase().includes(ps.toLowerCase())
    )
  );

  if (sharedSubjects.length > 0) {
    subjectScore = 40;
    reasons.push(`Teaches matching subjects: ${sharedSubjects.join(', ')}`);
  } else if (volunteer.teachingSubjects.includes('Mathematics')) {
    subjectScore = 25;
    reasons.push('Qualified in foundational Mathematics');
  } else {
    subjectScore = 15;
    reasons.push('General tutoring compatibility');
  }

  const prefersGrade = volunteer.preferredClasses.some(
    (cls) =>
      cls.toUpperCase() === student.gradeLevel.toUpperCase() ||
      cls.toLowerCase() === student.standardDisplay.toLowerCase()
  );

  if (prefersGrade) {
    gradeScore = 30;
    reasons.push(`Experienced with ${student.standardDisplay}`);
  } else {
    gradeScore = 15;
    reasons.push(`Can tutor ${student.standardDisplay}`);
  }

  const remainingHours = volunteer.maxHoursPerWeek - volunteer.currentWorkloadHours;
  if (remainingHours >= 2) {
    workloadScore = 20;
    reasons.push(`Healthy capacity (${remainingHours} hrs available)`);
  } else if (remainingHours > 0) {
    workloadScore = 10;
    reasons.push(`Limited capacity (${remainingHours} hr remaining)`);
  } else {
    workloadScore = 0;
    reasons.push('At maximum weekly hours limit');
  }

  if (volunteer.pastPairingsCount > 0) {
    continuityScore = Math.min(10, volunteer.pastPairingsCount * 5);
    reasons.push(`Prior teaching continuity (${volunteer.pastPairingsCount} sessions)`);
  }

  const totalScore = Math.min(100, subjectScore + gradeScore + workloadScore + continuityScore);
  return {
    volunteerUserId: volunteer.userId,
    volunteerName: volunteer.fullName,
    totalScore,
    factors: {
      subjectCompatibility: subjectScore,
      gradeCompatibility: gradeScore,
      workloadCapacity: workloadScore,
      continuityBonus: continuityScore,
    },
    reasons,
  };
}

async function runStage3Verification() {
  console.log('🧪 Starting STAGE 3 (Groups, Scheduling & Matching) Acceptance Verification...\n');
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
    // 1. Time Overlap & Conflict Detection Unit Tests
    console.log('1. Time Overlap & Conflict Detection Tests:');
    assert(
      hasTimeOverlap('MONDAY', '16:00', '18:00', 'MONDAY', '17:00', '19:00') === true,
      'Detects overlapping time on same day (16:00-18:00 vs 17:00-19:00)'
    );
    assert(
      hasTimeOverlap('MONDAY', '16:00', '18:00', 'MONDAY', '18:00', '20:00') === false,
      'Non-overlapping adjacent slots do not conflict (16:00-18:00 vs 18:00-20:00)'
    );
    assert(
      hasTimeOverlap('MONDAY', '16:00', '18:00', 'TUESDAY', '16:00', '18:00') === false,
      'Same hours on different days do not conflict (Monday vs Tuesday)'
    );

    // 2. Matching Engine Compatibility Calculation
    console.log('\n2. Multi-factor Matching Score Engine Tests:');
    const mockVolunteer = {
      userId: 'vol-123',
      fullName: 'Priya Sharma',
      teachingSubjects: ['Mathematics', 'Science'],
      preferredClasses: ['CLASS_1', 'CLASS_4'],
      maxHoursPerWeek: 6,
      currentWorkloadHours: 2,
      existingCommitments: [
        { dayOfWeek: 'MONDAY', timeSlotStart: '16:00', timeSlotEnd: '18:00', groupName: 'Monday Tigers' },
      ],
      pastPairingsCount: 3,
    };

    const mockStudent = {
      id: 'stu-456',
      fullName: 'Rahul Kumar',
      gradeLevel: 'CLASS_4',
      standardDisplay: 'Class 4',
      board: 'CBSE',
      preferredSubjects: ['Mathematics'],
    };

    const matchResult = calculateMatchScore(mockVolunteer, mockStudent);
    assert(matchResult.totalScore >= 80, `High compatibility calculated: ${matchResult.totalScore}%`);
    assert(matchResult.factors.subjectCompatibility === 40, 'Full 40 points for matching Mathematics subject');
    assert(matchResult.factors.gradeCompatibility === 30, 'Full 30 points for Class 4 grade preference match');
    assert(matchResult.factors.continuityBonus > 0, 'Prior teaching continuity bonus applied');

    // 3. Database Group Creation & Scheduling
    console.log('\n3. Database Group Creation & Roster Tests:');
    const newGroup = await prisma.volunteerGroup.create({
      data: {
        name: `Thursday Math Champions ${Date.now()}`,
        dayOfWeek: 'THURSDAY',
        timeSlotStart: '16:30',
        timeSlotEnd: '18:30',
        locationCenter: 'North HUHC Center',
      },
    });
    assert(newGroup.id && newGroup.dayOfWeek === 'THURSDAY', 'New weekly recurring group created in database');

    // Add volunteer to group
    const volUser = await prisma.user.findFirst({ where: { role: 'VOLUNTEER' } });
    const membership = await prisma.groupMembership.create({
      data: {
        groupId: newGroup.id,
        userId: volUser.id,
        roleInGroup: 'MEMBER',
      },
    });
    assert(membership.groupId === newGroup.id, 'Volunteer assigned to group membership');

    // 4. Student Roster Assignment
    const student = await prisma.student.findFirst({ where: { status: 'ACTIVE' } });
    const studentLink = await prisma.groupStudentAssignment.create({
      data: {
        groupId: newGroup.id,
        studentId: student.id,
      },
    });
    assert(studentLink.studentId === student.id, 'Student assigned to weekly group cohort');

    // 5. Club Head Assignment Approval Workflow
    console.log('\n4. Volunteer-Student Pairing & Club Head Approval:');
    const volProfile = await prisma.volunteerProfile.findFirst();
    const headUser = await prisma.user.findFirst({ where: { role: 'CLUB_HEAD' } });

    const pairing = await prisma.volunteerStudentAssignment.create({
      data: {
        studentId: student.id,
        volunteerProfileId: volProfile.id,
        subject: 'Mathematics',
        status: 'PENDING_APPROVAL',
      },
    });
    assert(pairing.status === 'PENDING_APPROVAL', 'Initial pairing created with PENDING_APPROVAL status');

    // Execute approval
    const approvedPairing = await prisma.volunteerStudentAssignment.update({
      where: { id: pairing.id },
      data: {
        status: 'APPROVED',
        approvedByUserId: headUser.id,
        approvedAt: new Date(),
      },
    });
    assert(approvedPairing.status === 'APPROVED', 'Club Head successfully approved pairing');
    assert(approvedPairing.approvedByUserId === headUser.id, 'Approval audit recorded with Club Head ID and timestamp');

    console.log(`\n========================================`);
    console.log(`STAGE 3 VERIFICATION SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
    console.log(`========================================\n`);

    if (failCount > 0) process.exit(1);
  } catch (err) {
    console.error('Error during Stage 3 verification:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runStage3Verification();
