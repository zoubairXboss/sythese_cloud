require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const orderRoutes = require('./routes/orders');
const { connect: connectRabbitMQ } = require('./rabbitmq');

const app = express();
const PORT = process.env.ORDER_SERVICE_PORT || 3003;

app.use(cors());
app.use(express.json());

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: { title: 'Order Service API', version: '1.0.0', description: 'Order management microservice' },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }
    }
  },
  apis: ['./src/routes/*.js']
});
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/orders', orderRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'order-service' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

mongoose.connect(process.env.MONGODB_URI)
  .then(async () => {
    console.log('Order Service: MongoDB connected');
    await connectRabbitMQ();
    app.listen(PORT, () => console.log(`Order Service running on port ${PORT}`));
  })
  .catch(err => {
    console.error('Order Service: startup error:', err.message);
    process.exit(1);
  });
