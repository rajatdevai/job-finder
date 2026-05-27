import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { rateLimiter } from './middleware/rateLimiter.js';
import { errorHandler } from './middleware/errorHandler.js';

// Load env variables
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Middleware
app.use(cors({
  origin: '*', // Restrict this in production to matching frontend origins
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: [
    'Content-Type', 
    'x-openai-key', 
    'x-google-key', 
    'x-google-cx', 
    'x-adzuna-id', 
    'x-adzuna-key', 
    'x-jsearch-key', 
    'x-hunter-key', 
    'Authorization'
  ]
}));
app.use(express.json());
app.use(rateLimiter);

// Serve uploads statically for preview if needed
app.use('/uploads', express.static(uploadsDir));

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Import route modules
import chatRoutes from './routes/chat.js';
import resumeRoutes from './routes/resume.js';
import jobsRoutes from './routes/jobs.js';
import emailRoutes from './routes/email.js';
import salaryRoutes from './routes/salary.js';
import hrRoutes from './routes/hr.js';

// Register routes
app.use('/api/chat', chatRoutes);
app.use('/api/resume', resumeRoutes);
app.use('/api/jobs', jobsRoutes);
app.use('/api/email', emailRoutes);
app.use('/api/salary', salaryRoutes);
app.use('/api/hr', hrRoutes);

// Global Error Handler (must be registered last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`[Job-Jarvis Server] Running on http://localhost:${PORT}`);
});
