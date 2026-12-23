const { spawn } = require('child_process');
const http = require('http');

function request(port, path, options = {}, body = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        host: '127.0.0.1',
        port,
        path,
        method: options.method || 'GET',
        headers: {
          'Content-Type': 'application/json',
          ...(options.headers || {}),
        },
      },
      (res) => {
        let data = '';
        res.on('data', (chunk) => (data += chunk));
        res.on('end', () => {
          let parsed = data;
          try {
            parsed = JSON.parse(data);
          } catch {}
          resolve({ statusCode: res.statusCode, headers: res.headers, body: parsed, raw: data });
        });
      }
    );
    req.on('error', reject);
    if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
    req.end();
  });
}

async function runExpressIntegrationTests() {
  console.log('======================================================================');
  console.log('🌐 HUHC ASPIRE — EXPRESS + REACT VITE SPA HTTP INTEGRATION TEST SUITE');
  console.log('======================================================================\n');

  const testPort = 5055;
  const serverProcess = spawn('node', ['server/dist/index.js'], {
    env: { ...process.env, PORT: String(testPort) },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  await new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('Server failed to start within timeout')), 10000);
    serverProcess.stdout.on('data', (chunk) => {
      if (chunk.toString().includes('listening')) {
        clearTimeout(timer);
        resolve();
      }
    });
    serverProcess.stderr.on('data', (chunk) => {
      console.error('[SERVER STDERR]', chunk.toString());
    });
  });

  let passed = 0;
  let failed = 0;

  function assert(condition, description) {
    if (condition) {
      console.log(`  ✅ PASS: ${description}`);
      passed++;
    } else {
      console.error(`  ❌ FAIL: ${description}`);
      failed++;
    }
  }

  try {
    // 1. Static React SPA & PWA
    const rootRes = await request(testPort, '/');
    assert(rootRes.statusCode === 200 && rootRes.raw.includes('<div id="root"></div>'), 'GET / serves React Vite SPA index.html');

    const spaRouteRes = await request(testPort, '/sessions/what-to-teach');
    assert(spaRouteRes.statusCode === 200 && spaRouteRes.raw.includes('<div id="root"></div>'), 'GET /sessions/what-to-teach serves SPA fallback HTML');

    const manifestRes = await request(testPort, '/manifest.json');
    assert(manifestRes.statusCode === 200 && manifestRes.body?.name?.includes('HUHC Aspire'), 'GET /manifest.json serves PWA manifest');

    // 2. Health & Unauthenticated Block
    const healthRes = await request(testPort, '/api/health');
    assert(healthRes.statusCode === 200 && healthRes.body.status === 'ok', 'GET /api/health returns 200 ok');

    const unauthRes = await request(testPort, '/api/students');
    assert(unauthRes.statusCode === 401, 'Unauthenticated GET /api/students returns 401');

    // 3. Club Head Auth & Endpoints
    const headLogin = await request(testPort, '/api/auth/login', { method: 'POST' }, {
      email: 'head@huhc.org',
      password: 'password123',
    });
    assert(headLogin.statusCode === 200 && headLogin.body.user.role === 'CLUB_HEAD', 'Club Head login returns 200 & role');
    const headCookie = headLogin.headers['set-cookie'][0].split(';')[0];

    const headDash = await request(testPort, '/api/dashboard/head', { headers: { Cookie: headCookie } });
    assert(headDash.statusCode === 200 && headDash.body.totalStudents >= 4, 'GET /api/dashboard/head returns live metrics');

    const headIncidents = await request(testPort, '/api/incidents', { headers: { Cookie: headCookie } });
    assert(headIncidents.statusCode === 200 && Array.isArray(headIncidents.body.incidents), 'Club Head GET /api/incidents returns 200');

    // 4. Volunteer Auth & Strict RBAC Checks
    const volLogin = await request(testPort, '/api/auth/login', { method: 'POST' }, {
      email: 'monday.vol@huhc.org',
      password: 'password123',
    });
    assert(volLogin.statusCode === 200 && volLogin.body.user.role === 'VOLUNTEER', 'Volunteer login returns 200 & role');
    const volCookie = volLogin.headers['set-cookie'][0].split(';')[0];

    const volHeadDash = await request(testPort, '/api/dashboard/head', { headers: { Cookie: volCookie } });
    assert(volHeadDash.statusCode === 403, 'Volunteer blocked from /api/dashboard/head (403 Forbidden)');

    const volIncidents = await request(testPort, '/api/incidents', { headers: { Cookie: volCookie } });
    assert(volIncidents.statusCode === 403, 'Volunteer blocked from confidential /api/incidents (403 Forbidden)');

    const volDash = await request(testPort, '/api/dashboard/volunteer', { headers: { Cookie: volCookie } });
    assert(volDash.statusCode === 200 && Array.isArray(volDash.body.recentHandovers), 'GET /api/dashboard/volunteer returns live data');

    // 5. Core Domain Routes & Rahul Continuity Workflow
    const studentsRes = await request(testPort, '/api/students', { headers: { Cookie: volCookie } });
    assert(studentsRes.statusCode === 200 && studentsRes.body.students.length >= 4, 'GET /api/students returns seeded roster');

    const rahul = studentsRes.body.students.find((s) => s.fullName.includes('Rahul'));
    const profileRes = await request(testPort, `/api/students/${rahul.id}`, { headers: { Cookie: volCookie } });
    assert(profileRes.statusCode === 200 && profileRes.body.student.fullName === rahul.fullName, 'GET /api/students/:id returns student profile');

    const continuityRes = await request(testPort, `/api/continuity/${rahul.id}`, { headers: { Cookie: volCookie } });
    assert(
      continuityRes.statusCode === 200 &&
        continuityRes.body.briefing?.lastSession?.understandingLevel === 'STRUGGLING',
      'GET /api/continuity/:studentId returns Rahul STRUGGLING handover briefing'
    );

    const curriculumRes = await request(testPort, '/api/curriculum?board=CBSE&gradeLevel=CLASS_4', {
      headers: { Cookie: volCookie },
    });
    assert(curriculumRes.statusCode === 200 && curriculumRes.body.subjects.length >= 1, 'GET /api/curriculum returns Class 4 CBSE syllabus');

    const leaderboardRes = await request(testPort, '/api/rewards/leaderboard', { headers: { Cookie: volCookie } });
    assert(leaderboardRes.statusCode === 200 && Array.isArray(leaderboardRes.body.leaderboard), 'GET /api/rewards/leaderboard returns effort standings');

    const analyticsRes = await request(testPort, '/api/analytics', { headers: { Cookie: headCookie } });
    assert(analyticsRes.statusCode === 200 && analyticsRes.body.summary?.totalStudents >= 4, 'GET /api/analytics returns organization metrics');

    const gkRes = await request(testPort, '/api/gk', { headers: { Cookie: volCookie } });
    assert(gkRes.statusCode === 200 && Boolean(gkRes.body.todayQuestion?.question), 'GET /api/gk returns Question of the Day');

    const logoutRes = await request(testPort, '/api/auth/logout', { method: 'POST', headers: { Cookie: volCookie } });
    assert(logoutRes.statusCode === 200 && logoutRes.body.success === true, 'POST /api/auth/logout returns 200');
  } finally {
    serverProcess.kill();
  }

  console.log('\n======================================================================');
  console.log(`EXPRESS + REACT INTEGRATION RESULTS: ${passed} PASSED, ${failed} FAILED`);
  console.log('======================================================================\n');

  if (failed > 0) process.exit(1);
}

runExpressIntegrationTests().catch((err) => {
  console.error('Fatal test failure:', err);
  process.exit(1);
});
