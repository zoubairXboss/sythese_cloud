require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const productRoutes = require('./routes/products');
const { connect: connectRabbitMQ, consume } = require('./rabbitmq');
const Product = require('./models/Product');

const app = express();
const PORT = process.env.PRODUCT_SERVICE_PORT || 3002;

app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Product Service API', version: '1.0.0', description: 'Product management microservice' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }
    }
  },
  apis: ['./src/routes/*.js']
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/products', productRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'product-service' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

async function handleOrderCreated(data) {
  for (const item of data.items) {
    await Product.findByIdAndUpdate(
      item.product,
      { $inc: { stock: -item.quantity } },
      { new: true }
    );
  }
  console.log(`Product Service: Stock updated for order ${data.orderId}`);
}

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Product Service: MongoDB connected');
    await connectRabbitMQ();
    consume('order.created', handleOrderCreated);
    app.listen(PORT, () => console.log(`Product Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Product Service: startup error:', err.message);
    process.exit(1);
  });
