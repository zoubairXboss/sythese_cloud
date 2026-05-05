require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.API_GATEWAY_PORT || 3000;

app.use(cors());

const AUTH_URL = process.env.AUTH_SERVICE_URL || 'http://localhost:3001';
const PRODUCT_URL = process.env.PRODUCT_SERVICE_URL || 'http://localhost:3002';
const ORDER_URL = process.env.ORDER_SERVICE_URL || 'http://localhost:3003';
const AI_URL = process.env.AI_SERVICE_URL || 'http://localhost:3004';

const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(401).json({ success: false, message: 'No token provided' });
  }
  try {
    req.user = jwt.verify(authHeader.split(' ')[1], process.env.JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ success: false, message: 'Invalid or expired token' });
  }
};

const errorHandler = (err, req, res) => {
  res.status(502).json({ success: false, message: `Service unavailable: ${err.message}` });
};

const forwardUser = (proxyReq, req) => {
  if (req.user) {
    proxyReq.setHeader('x-user-id', req.user.id);
    proxyReq.setHeader('x-user-role', req.user.role || 'user');
  }
};

// NOTE: app.use('/api/auth', handler) strips '/api/auth' before passing to middleware.
// So pathRewrite receives the remaining path (e.g. '/register', '/login').
// We prepend the service's base path to restore the full route.

app.use('/api/auth', createProxyMiddleware({
  target: AUTH_URL, changeOrigin: true,
  pathRewrite: (path) => '/auth' + path,
  on: { error: errorHandler }
}));

app.use('/api/products', createProxyMiddleware({
  target: PRODUCT_URL, changeOrigin: true,
  pathRewrite: (path) => '/products' + path,
  on: { error: errorHandler }
}));

app.use('/uploads', createProxyMiddleware({
  target: PRODUCT_URL, changeOrigin: true,
  pathRewrite: (path) => '/uploads' + path,
  on: { error: errorHandler }
}));

app.use('/api/orders', authenticateToken, createProxyMiddleware({
  target: ORDER_URL, changeOrigin: true,
  pathRewrite: (path) => '/orders' + path,
  on: { proxyReq: forwardUser, error: errorHandler }
}));

app.use('/api/ai', authenticateToken, createProxyMiddleware({
  target: AI_URL, changeOrigin: true,
  pathRewrite: (path) => '/ai' + path,
  on: { proxyReq: forwardUser, error: errorHandler }
}));

app.get('/health', (req, res) => res.json({ status: 'ok', service: 'api-gateway', timestamp: new Date().toISOString() }));
app.use((req, res) => res.status(404).json({ success: false, message: 'Route not found' }));

app.listen(PORT, () => console.log(`API Gateway running on port ${PORT}`));
