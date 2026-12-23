const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting HUHC Aspire Database Seed...');

  // 1. Clean existing records in correct relation order
  await prisma.studentBadgeAward.deleteMany();
  await prisma.achievementBadge.deleteMany();
  await prisma.studentPoint.deleteMany();
  await prisma.confidentialIncidentReport.deleteMany();
  await prisma.behaviourObservation.deleteMany();
  await prisma.engagementLog.deleteMany();
  await prisma.studentAssessmentResult.deleteMany();
  await prisma.assessment.deleteMany();
  await prisma.homeworkAssignment.deleteMany();
  await prisma.teachingHandover.deleteMany();
  await prisma.sessionTeachingRecord.deleteMany();
  await prisma.studentAttendance.deleteMany();
  await prisma.volunteerAttendance.deleteMany();
  await prisma.teachingSession.deleteMany();
  await prisma.volunteerStudentAssignment.deleteMany();
  await prisma.groupStudentAssignment.deleteMany();
  await prisma.groupMembership.deleteMany();
  await prisma.volunteerGroup.deleteMany();
  await prisma.studentSyllabusProgress.deleteMany();
  await prisma.aiRecommendation.deleteMany();
  await prisma.aiLessonPlan.deleteMany();
  await prisma.curriculumTopic.deleteMany();
  await prisma.curriculumChapter.deleteMany();
  await prisma.curriculumSubject.deleteMany();
  await prisma.studentPreferences.deleteMany();
  await prisma.student.deleteMany();
  await prisma.volunteerProfile.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.announcement.deleteMany();
  await prisma.user.deleteMany();

  const defaultPassword = await bcrypt.hash('password123', 10);

  // 2. Create Users
  const clubHead = await prisma.user.create({
    data: {
      email: 'head@huhc.org',
      passwordHash: defaultPassword,
      fullName: 'Prof. Ananya Sen',
      phone: '+91 98765 43210',
      role: 'CLUB_HEAD',
      status: 'ACTIVE',
    },
  });

  const mondayVol = await prisma.user.create({
    data: {
      email: 'monday.vol@huhc.org',
      passwordHash: defaultPassword,
      fullName: 'Priya Sharma (Monday Lead)',
      phone: '+91 98765 11111',
      role: 'VOLUNTEER',
      status: 'ACTIVE',
    },
  });

  const tuesdayVol = await prisma.user.create({
    data: {
      email: 'tuesday.vol@huhc.org',
      passwordHash: defaultPassword,
      fullName: 'Rohan Verma (Tuesday Lead)',
      phone: '+91 98765 22222',
      role: 'VOLUNTEER',
      status: 'ACTIVE',
    },
  });

  console.log('✅ Created Users: Club Head, Monday Volunteer, Tuesday Volunteer');

  // 3. Create Volunteer Profiles
  const mondayProfile = await prisma.volunteerProfile.create({
    data: {
      userId: mondayVol.id,
      collegeRollNumber: 'HU2024-CS-014',
      department: 'Computer Science',
      academicYear: '3rd Year',
      teachingSubjects: JSON.stringify(['Mathematics', 'Science', 'English']),
      preferredClasses: JSON.stringify(['NURSERY', 'LKG', 'UKG', 'CLASS_1', 'CLASS_2', 'CLASS_3', 'CLASS_4']),
      availabilitySlots: JSON.stringify([
        { dayOfWeek: 'MONDAY', startTime: '16:00', endTime: '18:00' },
        { dayOfWeek: 'WEDNESDAY', startTime: '16:00', endTime: '18:00' },
      ]),
      maxHoursPerWeek: 6,
      currentWorkloadHours: 2,
      bio: 'Passionate about foundational math literacy and active learning games.',
      isLeadEligible: true,
    },
  });

  const tuesdayProfile = await prisma.volunteerProfile.create({
    data: {
      userId: tuesdayVol.id,
      collegeRollNumber: 'HU2024-EC-052',
      department: 'Electronics',
      academicYear: '2nd Year',
      teachingSubjects: JSON.stringify(['Mathematics', 'Hindi', 'Science']),
      preferredClasses: JSON.stringify(['CLASS_4', 'CLASS_5', 'CLASS_6', 'CLASS_7']),
      availabilitySlots: JSON.stringify([
        { dayOfWeek: 'TUESDAY', startTime: '16:00', endTime: '18:00' },
        { dayOfWeek: 'THURSDAY', startTime: '16:00', endTime: '18:00' },
      ]),
      maxHoursPerWeek: 6,
      currentWorkloadHours: 2,
      bio: 'Focuses on visual problem solving, step-by-step math drills, and student confidence.',
      isLeadEligible: true,
    },
  });

  // 4. Create Volunteer Groups
  const mondayGroup = await prisma.volunteerGroup.create({
    data: {
      name: 'Monday Math & Science Tigers',
      dayOfWeek: 'MONDAY',
      timeSlotStart: '16:00',
      timeSlotEnd: '18:00',
      locationCenter: 'HUHC Sector 4 Community Room',
      maxVolunteers: 6,
      isActive: true,
    },
  });

  const tuesdayGroup = await prisma.volunteerGroup.create({
    data: {
      name: 'Tuesday STEM Explorers',
      dayOfWeek: 'TUESDAY',
      timeSlotStart: '16:00',
      timeSlotEnd: '18:00',
      locationCenter: 'HUHC Sector 4 Community Room',
      maxVolunteers: 6,
      isActive: true,
    },
  });

  // Group Memberships
  await prisma.groupMembership.create({
    data: {
      groupId: mondayGroup.id,
      userId: mondayVol.id,
      roleInGroup: 'LEADER',
    },
  });

  await prisma.groupMembership.create({
    data: {
      groupId: tuesdayGroup.id,
      userId: tuesdayVol.id,
      roleInGroup: 'LEADER',
    },
  });

  console.log('✅ Created Volunteer Profiles & Weekly Groups');

  // 5. Create Students (Foundational: Nursery, LKG, UKG and Elementary/Middle Classes)
  const rahul = await prisma.student.create({
    data: {
      registrationNumber: 'HUHC-2026-0042',
      fullName: 'Rahul Kumar',
      gender: 'MALE',
      gradeLevel: 'CLASS_4',
      standardDisplay: 'Class 4',
      board: 'CBSE',
      schoolName: 'Prathmik Vidyalaya Sector 4',
      mediumOfInstruction: 'HINDI',
      guardianName: 'Mohan Kumar',
      guardianPhone: '+91 98111 00042',
      guardianRelation: 'Father',
      address: 'Jhuggi Cluster, Block B, Room 14',
      academicLevel: 'AT_GRADE',
      status: 'ACTIVE',
      specialNotes: 'Attentive student; responds very well to diagrammatic math problems.',
    },
  });

  await prisma.studentPreferences.create({
    data: {
      studentId: rahul.id,
      preferredSubjects: JSON.stringify(['Mathematics', 'Science']),
      preferredTeachingStyle: 'Visual & Step-by-Step with Practice Drills',
      languagePreference: 'Hindi',
      volunteerGenderPref: 'NO_PREFERENCE',
      learningDifficultyNotes: 'Struggles when subtracting across zero with borrowing.',
    },
  });

  const aaravNursery = await prisma.student.create({
    data: {
      registrationNumber: 'HUHC-2026-0001',
      fullName: 'Aarav Sharma',
      gender: 'MALE',
      gradeLevel: 'NURSERY',
      standardDisplay: 'Nursery',
      board: 'CBSE',
      schoolName: 'Bal Bharti Anganwadi',
      mediumOfInstruction: 'HINDI',
      guardianName: 'Sunita Sharma',
      guardianPhone: '+91 98222 00001',
      guardianRelation: 'Mother',
      address: 'Community Center Line 1',
      academicLevel: 'AT_GRADE',
      status: 'ACTIVE',
      specialNotes: 'Enjoys coloring, tracing, and rhyme-based counting.',
    },
  });

  const meeraUkg = await prisma.student.create({
    data: {
      registrationNumber: 'HUHC-2026-0012',
      fullName: 'Meera Patel',
      gender: 'FEMALE',
      gradeLevel: 'UKG',
      standardDisplay: 'UKG',
      board: 'UP_BOARD',
      schoolName: 'Saraswati Bal Mandir',
      mediumOfInstruction: 'HINDI',
      guardianName: 'Ramesh Patel',
      guardianPhone: '+91 98333 00012',
      guardianRelation: 'Father',
      address: 'Near Water Tank',
      academicLevel: 'AT_GRADE',
      status: 'ACTIVE',
      specialNotes: 'Knows counting 1 to 20; currently learning basic 2-letter Hindi words.',
    },
  });

  const poojaClass7 = await prisma.student.create({
    data: {
      registrationNumber: 'HUHC-2026-0088',
      fullName: 'Pooja Devi',
      gender: 'FEMALE',
      gradeLevel: 'CLASS_7',
      standardDisplay: 'Class 7',
      board: 'UP_BOARD',
      schoolName: 'Kanya Uchchtar Vidyalaya',
      mediumOfInstruction: 'HINDI',
      guardianName: 'Sita Devi',
      guardianPhone: '+91 98444 00088',
      guardianRelation: 'Mother',
      address: 'Sector 4 Village Gali 3',
      academicLevel: 'BELOW_GRADE',
      status: 'ACTIVE',
      specialNotes: 'Dedicated and consistent; needs reinforcement in English vocabulary and fractions.',
    },
  });

  // Assign Students to Groups
  await prisma.groupStudentAssignment.create({
    data: { groupId: mondayGroup.id, studentId: rahul.id },
  });
  await prisma.groupStudentAssignment.create({
    data: { groupId: tuesdayGroup.id, studentId: rahul.id },
  });
  await prisma.groupStudentAssignment.create({
    data: { groupId: mondayGroup.id, studentId: aaravNursery.id },
  });
  await prisma.groupStudentAssignment.create({
    data: { groupId: tuesdayGroup.id, studentId: meeraUkg.id },
  });

  console.log('✅ Created Students (Nursery, UKG, Class 4, Class 7) and Assigned Cohorts');

  // 6. Curriculum Hierarchy (Foundational + CBSE Class 4 Math)
  const nurseryMath = await prisma.curriculumSubject.create({
    data: {
      name: 'Early Numbers & Tracing',
      board: 'CBSE',
      gradeLevel: 'NURSERY',
    },
  });

  const nurseryCh1 = await prisma.curriculumChapter.create({
    data: {
      subjectId: nurseryMath.id,
      chapterNumber: 1,
      title: 'Counting 1 to 10 with Objects',
    },
  });

  await prisma.curriculumTopic.create({
    data: {
      chapterId: nurseryCh1.id,
      topicNumber: 1,
      title: 'Recognizing Numbers 1 through 5',
      learningObjectives: 'Count physical blocks and identify written numeral symbols 1 to 5',
      difficultyTier: 1,
    },
  });

  const class4Math = await prisma.curriculumSubject.create({
    data: {
      name: 'Mathematics',
      board: 'CBSE',
      gradeLevel: 'CLASS_4',
    },
  });

  const mathCh3 = await prisma.curriculumChapter.create({
    data: {
      subjectId: class4Math.id,
      chapterNumber: 3,
      title: 'Operations: Addition and Subtraction',
    },
  });

  const topicAdd = await prisma.curriculumTopic.create({
    data: {
      chapterId: mathCh3.id,
      topicNumber: 1,
      title: '3-Digit Addition with Carrying',
      learningObjectives: 'Add numbers up to 3 digits with carrying across columns',
      difficultyTier: 1,
    },
  });

  const topicSub = await prisma.curriculumTopic.create({
    data: {
      chapterId: mathCh3.id,
      topicNumber: 2,
      title: '2-Digit and 3-Digit Subtraction with Borrowing',
      learningObjectives: 'Perform subtraction requiring borrowing from tens and hundreds, including zeroes',
      difficultyTier: 2,
    },
  });

  // 7. Seed Mandatory Stage 4 Scenario: Monday Session for Rahul
  const pastMonday = new Date();
  pastMonday.setDate(pastMonday.getDate() - 1); // Yesterday

  const mondaySession = await prisma.teachingSession.create({
    data: {
      groupId: mondayGroup.id,
      sessionDate: pastMonday,
      startTime: '16:00',
      endTime: '18:00',
      status: 'COMPLETED',
      generalNotes: 'Great session. All students engaged. Rahul showed good energy but struggled with subtraction zeros.',
      reportedByUserId: mondayVol.id,
      reportedAt: pastMonday,
    },
  });

  // Attendance
  await prisma.volunteerAttendance.create({
    data: { sessionId: mondaySession.id, userId: mondayVol.id, status: 'PRESENT' },
  });
  await prisma.studentAttendance.create({
    data: { sessionId: mondaySession.id, studentId: rahul.id, status: 'PRESENT' },
  });

  // Session Progress Record
  const rahulRecord = await prisma.sessionTeachingRecord.create({
    data: {
      sessionId: mondaySession.id,
      studentId: rahul.id,
      volunteerUserId: mondayVol.id,
      subject: 'Mathematics',
      chapterOrUnit: 'Chapter 3: Operations',
      topicsCovered: 'Addition with carrying; 2-digit subtraction with borrowing',
      understandingLevel: 'STRUGGLING', // Rahul struggles on Subtraction
      keyDifficulties: 'Confused when borrowing across zero (e.g. 503 - 147)',
      strengthsObserved: 'Very fast with single-digit addition and column alignment',
      homeworkAssignedText: 'Exercise 3.2 Questions 1 to 5 in notebook',
      homeworkDueDate: new Date(),
      recommendedNextTopic: 'Revise subtraction borrowing drills with zero placeholders before moving to word problems',
      volunteerFeedback: 'Encourage Rahul to use place value boxes when borrowing.',
    },
  });

  // Teaching Handover (Crucial for Stage 4 verification)
  await prisma.teachingHandover.create({
    data: {
      studentId: rahul.id,
      fromSessionId: mondaySession.id,
      lastTaughtSubject: 'Mathematics',
      lastTaughtTopic: 'Addition with carrying; 2-digit Subtraction with borrowing',
      recordedUnderstanding: 'STRUGGLING',
      strugglingPoints: 'Confused when borrowing across zero (e.g. 503 - 147)',
      assignedHomeworkBrief: 'Exercise 3.2 Questions 1 to 5',
      recommendedNextLesson: 'Revise subtraction borrowing drills with zero placeholders before moving to word problems',
      isAcknowledged: false,
    },
  });

  // Homework Assignment
  await prisma.homeworkAssignment.create({
    data: {
      studentId: rahul.id,
      sessionId: mondaySession.id,
      assignedByUserId: mondayVol.id,
      title: 'Exercise 3.2 (Q1-5) Borrowing Subtraction',
      subject: 'Mathematics',
      description: 'Solve questions 1 through 5 on page 24. Pay special attention to borrowing when a middle digit is zero.',
      dueDate: new Date(),
      status: 'PENDING',
    },
  });

  // Achievement Badges
  const badge1 = await prisma.achievementBadge.create({
    data: {
      code: 'ATTENDANCE_STREAK_5',
      title: 'Consistency Star',
      description: 'Attended 5 consecutive HUHC teaching sessions',
      iconName: 'Flame',
      requiredPoints: 50,
    },
  });

  const badge2 = await prisma.achievementBadge.create({
    data: {
      code: 'HOMEWORK_HERO',
      title: 'Homework Hero',
      description: 'Submitted homework assignments on time',
      iconName: 'Award',
      requiredPoints: 30,
    },
  });

  await prisma.studentPoint.create({
    data: {
      studentId: rahul.id,
      points: 15,
      category: 'ATTENDANCE',
      reason: 'Punctual attendance for Monday Mathematics session',
      awardedByUserId: mondayVol.id,
    },
  });

  console.log('✅ Pre-seeded Stage 4 Rahul Continuity scenario (Monday report & Handover ready for Tuesday)');
  console.log('🎉 Seeding successfully completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
