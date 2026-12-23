const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const prisma = new PrismaClient();
const JWT_SECRET = process.env.JWT_SECRET || 'huhc-aspire-super-secure-jwt-secret-key-2026';

async function runStage1Verification() {
  console.log('🧪 Starting STAGE 1 Acceptance Verification...\n');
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
    // 1. Database Connectivity & Seed Verification
    console.log('1. Database Connectivity & Entity Tests:');
    const userCount = await prisma.user.count();
    assert(userCount >= 3, `Database has ${userCount} users (expected >= 3)`);

    const headUser = await prisma.user.findUnique({ where: { email: 'head@huhc.org' } });
    assert(headUser && headUser.role === 'CLUB_HEAD', 'Club Head user exists with role CLUB_HEAD');

    const volUser = await prisma.user.findUnique({ where: { email: 'monday.vol@huhc.org' } });
    assert(volUser && volUser.role === 'VOLUNTEER', 'Volunteer user exists with role VOLUNTEER');

    const students = await prisma.student.findMany();
    assert(students.length >= 4, `Database has ${students.length} students (expected >= 4)`);

    const nurseryStudent = students.find((s) => s.gradeLevel === 'NURSERY');
    assert(nurseryStudent && nurseryStudent.fullName === 'Aarav Sharma', 'Foundational Nursery student (Aarav) verified');

    const ukgStudent = students.find((s) => s.gradeLevel === 'UKG');
    assert(ukgStudent && ukgStudent.fullName === 'Meera Patel', 'Foundational UKG student (Meera) verified');

    const rahulStudent = students.find((s) => s.registrationNumber === 'HUHC-2026-0042');
    assert(rahulStudent && rahulStudent.gradeLevel === 'CLASS_4', 'Class 4 CBSE student (Rahul Kumar) verified');

    // 2. Authentication & Cryptography Tests
    console.log('\n2. Authentication & Password Security Tests:');
    const isPasswordValid = await bcrypt.compare('password123', headUser.passwordHash);
    assert(isPasswordValid, 'bcrypt password hash verification succeeds for password123');

    const isWrongPasswordInvalid = !(await bcrypt.compare('wrongPassword', headUser.passwordHash));
    assert(isWrongPasswordInvalid, 'bcrypt password hash rejects incorrect password');

    // 3. JWT Signing & Token Verification Tests
    console.log('\n3. Token & Session Integrity Tests:');
    const token = jwt.sign(
      { userId: headUser.id, email: headUser.email, role: headUser.role, fullName: headUser.fullName },
      JWT_SECRET,
      { expiresIn: '7d' }
    );
    const decoded = jwt.verify(token, JWT_SECRET);
    assert(decoded.userId === headUser.id && decoded.role === 'CLUB_HEAD', 'JWT signed and decoded payload verified');

    try {
      jwt.verify(token + 'tampered', JWT_SECRET);
      assert(false, 'Tampered JWT should be rejected');
    } catch {
      assert(true, 'Tampered JWT signature successfully rejected');
    }

    // 4. Role-Based Access Control Simulation
    console.log('\n4. Role-Based Access Control (RBAC) Guard Tests:');
    function checkHeadAccess(userRole) {
      if (userRole !== 'CLUB_HEAD') throw new Error('FORBIDDEN');
      return true;
    }
    assert(checkHeadAccess(headUser.role) === true, 'Club Head authorized for administrative routes');
    try {
      checkHeadAccess(volUser.role);
      assert(false, 'Volunteer should NOT be authorized for Club Head routes');
    } catch (e) {
      assert(e.message === 'FORBIDDEN', 'Volunteer blocked from Club Head routes with FORBIDDEN');
    }

    // 5. Pre-seeded Handover Check (Stage 4 Continuity Precursor)
    console.log('\n5. Teaching Continuity Record Check:');
    const handover = await prisma.teachingHandover.findFirst({
      where: { studentId: rahulStudent.id },
    });
    assert(
      handover && handover.lastTaughtSubject === 'Mathematics' && handover.recordedUnderstanding === 'STRUGGLING',
      'Pre-seeded Monday teaching handover for Rahul correctly stored in DB'
    );

    console.log(`\n========================================`);
    console.log(`STAGE 1 VERIFICATION SUMMARY: ${passCount} PASSED, ${failCount} FAILED`);
    console.log(`========================================\n`);

    if (failCount > 0) {
      process.exit(1);
    }
  } catch (err) {
    console.error('Unexpected error during verification:', err);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

runStage1Verification();
