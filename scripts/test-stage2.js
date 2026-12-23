const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function runStage2Verification() {
  console.log('🧪 Starting STAGE 2 (Student & Volunteer Management) Acceptance Verification...\n');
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
    // 1. Student Creation with Foundational & Standard Grades
    console.log('1. Student Intake & Preferences Persistence:');
    const testRegId = `HUHC-TEST-${Date.now()}`;
    const newStudent = await prisma.student.create({
      data: {
        fullName: 'Kavita Kumari',
        registrationNumber: testRegId,
        gradeLevel: 'LKG',
        standardDisplay: 'LKG',
        board: 'UP_BOARD',
        schoolName: 'Bal Kalyan Vidyalaya',
        mediumOfInstruction: 'HINDI',
        guardianName: 'Sanjay Kumar',
        guardianPhone: '+91 99887 76655',
        guardianRelation: 'Father',
        address: 'Cluster B, Room 7',
        academicLevel: 'AT_GRADE',
        preferences: {
          create: {
            preferredSubjects: JSON.stringify(['Early Literacy', 'Counting']),
            preferredTeachingStyle: 'Storytelling & Flashcards',
            languagePreference: 'Hindi',
            learningDifficultyNotes: 'Needs patience with Hindi Akshar recognition',
          },
        },
      },
      include: { preferences: true },
    });

    assert(newStudent.id && newStudent.fullName === 'Kavita Kumari', 'New student registered successfully');
    assert(newStudent.gradeLevel === 'LKG', 'Student assigned foundational LKG grade');
    assert(
      newStudent.preferences && newStudent.preferences.learningDifficultyNotes.includes('Hindi Akshar'),
      'Student learning preferences persisted into database'
    );

    // 2. Duplicate Registration Prevention
    console.log('\n2. Duplicate Registration Prevention:');
    try {
      await prisma.student.create({
        data: {
          fullName: 'Duplicate Kavita',
          registrationNumber: testRegId, // same registration ID
          gradeLevel: 'LKG',
          guardianName: 'Sanjay',
          guardianPhone: '9988776655',
        },
      });
      assert(false, 'Duplicate registration number should fail');
    } catch (e) {
      assert(true, 'Database constraint prevented duplicate student registration number');
    }

    // 3. Student Profile Updating
    console.log('\n3. Student Profile Update & Verification:');
    const updated = await prisma.student.update({
      where: { id: newStudent.id },
      data: {
        schoolName: 'Upgraded Model Vidyalaya',
        academicLevel: 'ABOVE_GRADE',
      },
    });
    assert(
      updated.schoolName === 'Upgraded Model Vidyalaya' && updated.academicLevel === 'ABOVE_GRADE',
      'Student profile updated with new school and academic standing'
    );

    // 4. Grade Level Diversity (Nursery, LKG, UKG, Class 1-10)
    console.log('\n4. Grade Level Spectrum Check:');
    const gradesInDb = await prisma.student.findMany({
      select: { gradeLevel: true, standardDisplay: true },
    });
    const uniqueGrades = new Set(gradesInDb.map((s) => s.gradeLevel));
    assert(uniqueGrades.has('NURSERY'), 'Nursery students present in database');
    assert(uniqueGrades.has('LKG'), 'LKG students present in database');
    assert(uniqueGrades.has('UKG'), 'UKG students present in database');
    assert(uniqueGrades.has('CLASS_4'), 'Class 4 students present in database');

    // 5. Volunteer Registration & Workload
    console.log('\n5. Volunteer Registration & Workload Capacity:');
    const volEmail = `volunteer.test.${Date.now()}@huhc.org`;
    const newVol = await prisma.user.create({
      data: {
        fullName: 'Sameer Khan',
        email: volEmail,
        passwordHash: 'dummyhash',
        role: 'VOLUNTEER',
        volunteerProfile: {
          create: {
            collegeRollNumber: 'HU2025-CS-999',
            department: 'Computer Science',
            academicYear: '2nd Year',
            teachingSubjects: JSON.stringify(['Mathematics', 'Science']),
            preferredClasses: JSON.stringify(['CLASS_3', 'CLASS_4', 'CLASS_5']),
            maxHoursPerWeek: 8,
            currentWorkloadHours: 4,
          },
        },
      },
      include: { volunteerProfile: true },
    });

    assert(newVol.id && newVol.volunteerProfile.maxHoursPerWeek === 8, 'Volunteer registered with max weekly hours cap');
    assert(newVol.volunteerProfile.currentWorkloadHours === 4, 'Volunteer workload hours tracked');

    // 6. Duplicate Volunteer Email Prevention
    try {
      await prisma.user.create({
        data: {
          fullName: 'Duplicate Sameer',
          email: volEmail,
          passwordHash: 'dummyhash',
        },
      });
      assert(false, 'Duplicate volunteer email should fail');
    } catch {
      assert(true, 'Database constraint prevented duplicate volunteer email');
    }

    // 7. Role-Based Archival Verification (Soft Delete)
    console.log('\n6. Student Archival (Soft Delete):');
    const archivedStudent = await prisma.student.update({
      where: { id: newStudent.id },
      data: { status: 'ARCHIVED' },
    });
    assert(archivedStudent.status === 'ARCHIVED', 'Student successfully archived without deleting historical record');

    console.log(`\n========================================`);
    console.log(`STAGE 2 VERIFICATION SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
    console.log(`========================================\n`);

    if (failCount > 0) process.exit(1);
  } catch (err) {
    console.error('Error during Stage 2 verification:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runStage2Verification();
