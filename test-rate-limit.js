const http = require('http');

const PORT = process.env.PORT || 3007;

function makeRequest(path, method = 'GET', body = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: PORT,
      path: path,
      method: method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    const req = http.request(options, (res) => {
      let data = '';
      res.on('data', (chunk) => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: {
            'X-RateLimit-Limit': res.headers['x-ratelimit-limit'],
            'X-RateLimit-Remaining': res.headers['x-ratelimit-remaining'],
            'Retry-After': res.headers['retry-after']
          },
          body: data ? JSON.parse(data) : null
        });
      });
    });
    req.on('error', reject);
    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function testTestEndpoint() {
  console.log('=== Test 1: Test Rate Limit Endpoint (3 req/min) ===\n');
  for (let i = 0; i < 5; i++) {
    const result = await makeRequest('/api/test/rate-limit');
    console.log(`Request ${i+1}: Status=${result.status}, Remaining=${result.headers['X-RateLimit-Remaining'] || 'N/A'}`);
    if (result.status === 429) {
      console.log('  Rate limited! Retry-After:', result.headers['Retry-After'], 'seconds');
      break;
    }
  }
  console.log();
}

async function testAvailabilityEndpoint() {
  console.log('=== Test 2: Availability Endpoint (30 req/min) ===\n');

  const body = {
    organization_id: 'org-1',
    start_at: '2026-01-15T00:00:00Z',
    end_at: '2026-01-18T00:00:00Z'
  };

  let successCount = 0;
  let rateLimitedAt = 0;

  // Make 32 requests to hit the rate limit
  for (let i = 0; i < 32; i++) {
    const result = await makeRequest('/api/availability', 'POST', body);
    if (result.status === 200) {
      successCount++;
      if (i < 3 || i > 28) { // Show first 3 and last 3
        console.log(`Request ${i+1}: Status=${result.status}, Remaining=${result.headers['X-RateLimit-Remaining']}`);
      } else if (i === 3) {
        console.log('  ... (requests 4-29 succeed) ...');
      }
    } else if (result.status === 429) {
      rateLimitedAt = i + 1;
      console.log(`Request ${i+1}: Status=${result.status} - RATE LIMITED`);
      console.log('  Retry-After:', result.headers['Retry-After'], 'seconds');
      console.log('  Error:', result.body?.error?.message);
      break;
    } else {
      console.log(`Request ${i+1}: Status=${result.status} - ERROR`);
    }
  }

  console.log(`\nSummary: ${successCount} successful requests before rate limit at request ${rateLimitedAt}`);
  console.log('Expected: 30 successful, rate limited at request 31');
  console.log();
}

async function testAdminEndpoint() {
  console.log('=== Test 3: Admin Endpoint (100 req/min) ===\n');

  // Make a few requests to admin endpoint (no auth, should fail with 401, not 429)
  for (let i = 0; i < 3; i++) {
    const result = await makeRequest('/api/admin/bookings');
    console.log(`Request ${i+1}: Status=${result.status}`);
    if (result.status === 401) {
      console.log('  Expected: 401 Unauthorized (no auth token)');
    }
  }
  console.log();
}

async function testBookingsEndpoint() {
  console.log('=== Test 4: Public Bookings Endpoint (10 req/min) ===\n');

  let successCount = 0;
  let rateLimitedAt = 0;

  // Make 12 requests to hit the rate limit
  for (let i = 0; i < 12; i++) {
    const result = await makeRequest('/api/bookings');
    if (result.status === 200) {
      successCount++;
      console.log(`Request ${i+1}: Status=${result.status}, Remaining=${result.headers['X-RateLimit-Remaining']}`);
    } else if (result.status === 429) {
      rateLimitedAt = i + 1;
      console.log(`Request ${i+1}: Status=${result.status} - RATE LIMITED`);
      console.log('  Retry-After:', result.headers['Retry-After'], 'seconds');
      break;
    }
  }

  console.log(`\nSummary: ${successCount} successful requests before rate limit at request ${rateLimitedAt}`);
  console.log('Expected: 10 successful, rate limited at request 11');
  console.log();
}

async function main() {
  console.log('======================================');
  console.log('Rate Limiting Verification Tests');
  console.log(`Testing against http://localhost:${PORT}`);
  console.log('======================================\n');

  await testTestEndpoint();
  await testAvailabilityEndpoint();
  await testBookingsEndpoint();
  await testAdminEndpoint();

  console.log('======================================');
  console.log('All tests complete!');
  console.log('======================================');
}

main().catch(console.error);
