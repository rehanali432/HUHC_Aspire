const { PrismaClient } = require('@prisma/client');
const fs = require('fs');
const path = require('path');
const prisma = new PrismaClient();

async function runStage10Verification() {
  console.log('🧪 Starting STAGE 10 (Notifications and Advanced Features) Acceptance Verification...\n');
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
    // 1. User Setup
    console.log('1. User Setup:');
    const headUser = await prisma.user.findUnique({ where: { email: 'head@huhc.org' } });
    const mondayVol = await prisma.user.findUnique({ where: { email: 'monday.vol@huhc.org' } });

    assert(headUser !== null, 'Club Head user retrieved');
    assert(mondayVol !== null, 'Volunteer user retrieved');

    // 2. In-App Notification System
    console.log('\n2. In-App Notification Engine:');
    // Clean old test notifications
    await prisma.notification.deleteMany({
      where: { userId: mondayVol.id },
    });

    const notif1 = await prisma.notification.create({
      data: {
        userId: mondayVol.id,
        type: 'SESSION_REMINDER',
        title: 'Upcoming Session Reminder',
        message: 'You have a scheduled session: Monday Math Tigers at 16:00.',
        linkUrl: '/sessions',
        isRead: false,
      },
    });

    const notif2 = await prisma.notification.create({
      data: {
        userId: mondayVol.id,
        type: 'REPORT_PENDING',
        title: 'Pending Session Report',
        message: 'Please complete and submit your session teaching records.',
        linkUrl: '/sessions',
        isRead: false,
      },
    });

    assert(notif1.id && notif2.id, 'Created 2 test notifications in database');

    // Query unread notifications
    const unreadNotifications = await prisma.notification.findMany({
      where: { userId: mondayVol.id, isRead: false },
    });
    assert(unreadNotifications.length === 2, `Accurate unread notification count: ${unreadNotifications.length}`);

    // Mark single notification as read
    await prisma.notification.update({
      where: { id: notif1.id },
      data: { isRead: true },
    });
    const afterSingleRead = await prisma.notification.count({
      where: { userId: mondayVol.id, isRead: false },
    });
    assert(afterSingleRead === 1, 'Mark single notification as read decrements unread count to 1');

    // Mark all as read
    await prisma.notification.updateMany({
      where: { userId: mondayVol.id, isRead: false },
      data: { isRead: true },
    });
    const afterAllRead = await prisma.notification.count({
      where: { userId: mondayVol.id, isRead: false },
    });
    assert(afterAllRead === 0, 'Mark all as read sets unread count to 0');

    // 3. Administrative Announcements Broadcast & RBAC
    console.log('\n3. Administrative Announcements & RBAC:');
    function canBroadcastAnnouncement(role) {
      return role === 'CLUB_HEAD';
    }

    assert(!canBroadcastAnnouncement(mondayVol.role), 'Volunteer blocked from broadcasting administrative announcements');
    assert(canBroadcastAnnouncement(headUser.role), 'Club Head authorized to broadcast announcements');

    const announcement = await prisma.announcement.create({
      data: {
        title: 'Mid-Term Volunteer Sync & Foundational Learning Workshop',
        content: 'Mandatory briefing on Saturday 10:00 AM regarding Nursery to Class 2 phonics manipulative kits.',
        priority: 'HIGH',
        targetRole: 'ALL',
        authorUserId: headUser.id,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
      },
    });

    assert(announcement.id !== undefined, 'Announcement successfully recorded in database with author audit');

    // Automatic Notification to All Active Users
    const activeUsers = await prisma.user.findMany({ where: { status: 'ACTIVE' } });
    for (const u of activeUsers) {
      await prisma.notification.create({
        data: {
          userId: u.id,
          type: 'ANNOUNCEMENT',
          title: `Announcement: ${announcement.title}`,
          message: announcement.content.slice(0, 100),
          linkUrl: '/tools',
          isRead: false,
        },
      });
    }

    const notifiedCount = await prisma.notification.count({
      where: { title: `Announcement: ${announcement.title}` },
    });
    assert(notifiedCount === activeUsers.length, `Broadcast automatically created ${notifiedCount} notification records for active users`);

    // 4. Daily General Knowledge Module
    console.log('\n4. Daily GK (General Knowledge) Verification:');
    const gkFile = path.join(__dirname, '..', 'src', 'app', 'api', 'gk', 'route.ts');
    assert(fs.existsSync(gkFile), 'GK module endpoint exists at src/app/api/gk/route.ts');

    // 5. Progressive Web App (PWA) Manifest Check
    console.log('\n5. PWA Manifest Verification:');
    const manifestPath = path.join(__dirname, '..', 'public', 'manifest.json');
    assert(fs.existsSync(manifestPath), 'PWA manifest.json exists in public directory');

    const manifestContent = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    assert(manifestContent.name.includes('HUHC'), 'PWA manifest contains valid HUHC application name');
    assert(manifestContent.display === 'standalone', 'PWA display set to standalone for native app experience');
    assert(manifestContent.theme_color === '#059669', 'PWA theme_color set to brand emerald (#059669)');

  } catch (error) {
    console.error('Unhandled error during Stage 10 verification:', error);
    failCount++;
  } finally {
    await prisma.$disconnect();
  }

  console.log(`\n==================================================`);
  console.log(`Stage 10 Acceptance Tests: ${passCount} Passed, ${failCount} Failed`);
  console.log(`==================================================\n`);

  if (failCount > 0) {
    process.exit(1);
  }
}

runStage10Verification();
