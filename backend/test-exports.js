const http = require('http');

// Helper to make POST login request
function login() {
  return new Promise((resolve, reject) => {
    const data = JSON.stringify({
      email: 'manajer@tokoku.com',
      password: 'password123'
    });

    const req = http.request({
      hostname: 'localhost',
      port: 3001,
      path: '/api/auth/login',
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Content-Length': data.length
      }
    }, res => {
      let body = '';
      res.on('data', chunk => body += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(body);
          if (parsed.success && parsed.data && parsed.data.token) {
            resolve(parsed.data.token);
          } else {
            reject(new Error('Login failed: ' + body));
          }
        } catch (e) {
          reject(e);
        }
      });
    });

    req.on('error', reject);
    req.write(data);
    req.end();
  });
}

// Helper to check export headers
function checkExport(path) {
  return new Promise((resolve, reject) => {
    http.get(`http://localhost:3001${path}`, res => {
      console.log(`GET ${path.split('?')[0]}`);
      console.log(`Status: ${res.statusCode}`);
      console.log(`Content-Type: ${res.headers['content-type']}`);
      console.log(`Content-Disposition: ${res.headers['content-disposition']}`);
      console.log('---');
      resolve(res.statusCode);
    }).on('error', reject);
  });
}

async function runTests() {
  try {
    const token = await login();
    console.log('Login successful. Obtained token.');
    console.log('---');

    // Test sales PDF export with token
    await checkExport(`/api/reports/export/pdf/sales?token=${token}`);
    
    // Test sales Excel export with token
    await checkExport(`/api/reports/export/excel/sales?token=${token}`);

    // Test stock PDF export with token
    await checkExport(`/api/reports/export/pdf/stock?token=${token}`);

    // Test profit-loss Excel export with token
    await checkExport(`/api/reports/export/excel/profit-loss?token=${token}`);

  } catch (err) {
    console.error('Test failed:', err);
  }
}

runTests();
