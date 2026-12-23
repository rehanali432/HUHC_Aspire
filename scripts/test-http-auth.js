const http = require('http');

async function testHttpAuth() {
  const port = parseInt(process.env.PORT || '5000', 10);
  console.log(`🌐 Starting Live HTTP Endpoint Verification against http://localhost:${port} ...\n`);

  let passCount = 0;
  let failCount = 0;

  function assert(condition, name) {
    if (condition) {
      console.log(`  ✅ PASS: ${name}`);
      passCount++;
    } else {
      console.error(`  ❌ FAIL: ${name}`);
      failCount++;
    }
  }

  function makeRequest(path, options = {}, body = null) {
    return new Promise((resolve, reject) => {
      const req = http.request(
        {
          host: '127.0.0.1',
          port,
          path,
          method: options.method || 'GET',
          headers: options.headers || {},
        },
        (res) => {
          let data = '';
          res.on('data', (chunk) => (data += chunk));
          res.on('end', () => {
            resolve({
              statusCode: res.statusCode,
              headers: res.headers,
              body: data,
            });
          });
        }
      );
      req.on('error', reject);
      if (body) req.write(typeof body === 'string' ? body : JSON.stringify(body));
      req.end();
    });
  }

  try {
    // 1. Test /login page renders
    const loginPageRes = await makeRequest('/login');
    assert(loginPageRes.statusCode === 200, 'GET /login returns 200 OK');
    assert(loginPageRes.body.includes('HUHC Aspire'), 'Login page includes "HUHC Aspire" brand');

    // 2. Test Invalid Credentials
    const badLoginRes = await makeRequest(
      '/api/auth/login',
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: 'head@huhc.org', password: 'wrongPassword' }
    );
    assert(badLoginRes.statusCode === 401, 'POST /api/auth/login with wrong password returns 401');

    // 3. Test Club Head Login
    const headLoginRes = await makeRequest(
      '/api/auth/login',
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: 'head@huhc.org', password: 'password123' }
    );
    assert(headLoginRes.statusCode === 200, 'POST /api/auth/login (Club Head) returns 200 OK');
    const headData = JSON.parse(headLoginRes.body);
    assert(headData.user.role === 'CLUB_HEAD', 'Club Head user role returned in body');
    const setCookie = headLoginRes.headers['set-cookie'];
    assert(
      setCookie && setCookie.some((c) => c.includes('huhc_auth_token')),
      'Set-Cookie header sets huhc_auth_token HTTP-only cookie'
    );

    const authToken = setCookie[0].split(';')[0];

    // 4. Test /api/auth/me with Cookie
    const meRes = await makeRequest('/api/auth/me', {
      headers: { Cookie: authToken },
    });
    assert(meRes.statusCode === 200, 'GET /api/auth/me with cookie returns 200 OK');
    const meData = JSON.parse(meRes.body);
    assert(meData.user.email === 'head@huhc.org', 'Session verified for head@huhc.org');

    // 5. Test Volunteer Login
    const volLoginRes = await makeRequest(
      '/api/auth/login',
      { method: 'POST', headers: { 'Content-Type': 'application/json' } },
      { email: 'monday.vol@huhc.org', password: 'password123' }
    );
    assert(volLoginRes.statusCode === 200, 'POST /api/auth/login (Volunteer) returns 200 OK');
    const volData = JSON.parse(volLoginRes.body);
    assert(volData.user.role === 'VOLUNTEER', 'Volunteer user role returned in body');

    // 6. Test Logout
    const logoutRes = await makeRequest('/api/auth/logout', { method: 'POST' });
    assert(logoutRes.statusCode === 200, 'POST /api/auth/logout returns 200 OK');

    console.log(`\n========================================`);
    console.log(`HTTP AUTH VERIFICATION: ${passCount} PASSED, ${failCount} FAILED`);
    console.log(`========================================\n`);

    if (failCount > 0) process.exit(1);
  } catch (err) {
    console.error('Error during HTTP auth test:', err);
    process.exit(1);
  }
}

testHttpAuth();
