require('dotenv').config();
const express = require('express');
const cors = require('cors');
const swaggerJsdoc = require('swagger-jsdoc');
const swaggerUi = require('swagger-ui-express');
const aiRoutes = require('./routes/ai');

const app = express();
const PORT = process.env.AI_SERVICE_PORT || 3004;

app.use(cors());
app.use(express.json());

const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'AI Service API',
      version: '1.0.0',
      description: 'AI-powered features using Groq (LLaMA 3.1) — free alternative to OpenAI'
    },
    components: {
      securitySchemes: { bearerAuth: { type: 'http', scheme: 'bearer', bearerFormat: 'JWT' } }
    }
  },
  apis: ['./src/routes/*.js']
});

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use('/ai', aiRoutes);
app.get('/health', (req, res) => res.json({ status: 'ok', service: 'ai-service', model: 'llama-3.1-8b-instant (Groq)' }));

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ success: false, message: 'Internal server error' });
});

app.listen(PORT, () => console.log(`AI Service running on port ${PORT} (powered by Groq)`));
