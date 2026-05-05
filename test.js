const http = require('http');

function req(port, path, method = 'GET', body = null, extraHeaders = {}) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const options = {
      hostname: 'localhost', port, path, method,
      headers: { 'Content-Type': 'application/json', ...extraHeaders,
        ...(data ? { 'Content-Length': Buffer.byteLength(data) } : {}) }
    };
    const r = http.request(options, res => {
      let b = '';
      res.on('data', d => b += d);
      res.on('end', () => {
        try { resolve({ status: res.statusCode, body: JSON.parse(b) }); }
        catch { resolve({ status: res.statusCode, body: { raw: b.slice(0, 100) } }); }
      });
    });
    r.on('error', reject);
    if (data) r.write(data);
    r.end();
  });
}

function ok(cond, label, detail) {
  console.log(`  [${cond ? '✓' : '✗'}] ${label}${detail ? ' — ' + detail : ''}`);
}

async function main() {
  console.log('\n===== ShopCloud Full Test =====\n');

  // 1. Health checks
  console.log('--- Health Checks ---');
  for (const [name, port] of [['Gateway',3000],['Auth',3001],['Products',3002],['Orders',3003],['AI',3004]]) {
    const r = await req(port, '/health');
    ok(r.status === 200 && r.body.status === 'ok', `${name} Service`);
  }

  // 2. Auth — test directly on port 3001
  console.log('\n--- Auth Service (direct: 3001) ---');
  const email = `test${Date.now()}@shopcloud.com`;
  const regR = await req(3001, '/auth/register', 'POST', { name: 'Zoubair', email, password: 'secret123' });
  ok(regR.status === 201, 'Register', regR.body.success ? `user: ${email}` : regR.body.message);
  const token = regR.body.token;

  const loginR = await req(3001, '/auth/login', 'POST', { email, password: 'secret123' });
  ok(loginR.status === 200, 'Login', loginR.body.success ? 'JWT received' : loginR.body.message);

  const meR = await req(3001, '/auth/me', 'GET', null, { Authorization: `Bearer ${token}` });
  ok(meR.status === 200, 'Get /me', meR.body.user?.name);

  // 3. Products — direct on 3002
  console.log('\n--- Product Service (direct: 3002) ---');
  const createP = await req(3002, '/products', 'POST', {
    name: 'iPhone 15 Pro', description: 'Latest Apple flagship smartphone with titanium design.',
    price: 1199.99, category: 'electronics', stock: 30
  });
  ok(createP.status === 201, 'Create Product', createP.body.data?.name);

  const listP = await req(3002, '/products');
  ok(listP.status === 200, 'List Products', `${listP.body.data?.length} products found`);

  const searchP = await req(3002, '/products?search=iPhone');
  ok(searchP.status === 200, 'Search Products', `${searchP.body.data?.length} results for "iPhone"`);

  // 4. Gateway proxy test
  console.log('\n--- API Gateway (port 3000) ---');
  const gwHealth = await req(3000, '/health');
  ok(gwHealth.status === 200, 'Gateway health');

  const gwProducts = await req(3000, '/api/products');
  ok(gwProducts.status === 200, 'GET /api/products via Gateway', `${gwProducts.body.data?.length} products`);

  // 5. AI Service — direct on 3004
  console.log('\n--- AI Service / Groq (direct: 3004) ---');
  const aiChat = await req(3004, '/ai/chat', 'POST', { message: 'What is your return policy?' });
  ok(aiChat.status === 200, 'AI Chat', aiChat.body.reply?.slice(0, 60) + '...');

  const aiDesc = await req(3004, '/ai/description', 'POST', { productName: 'Wireless Headphones', category: 'electronics', keywords: 'bluetooth, noise cancelling' });
  ok(aiDesc.status === 200, 'AI Description', aiDesc.body.description?.slice(0, 60) + '...');

  console.log('\n===== Done =====\n');
}

main().catch(console.error);
