import dotenv from 'dotenv';
import path from 'path';
import fs from 'fs';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';

import authRoutes from './routes/auth';
import dashboardRoutes from './routes/dashboard';
import studentsRoutes from './routes/students';
import volunteersRoutes from './routes/volunteers';
import groupsRoutes from './routes/groups';
import matchingRoutes from './routes/matching';
import sessionsRoutes from './routes/sessions';
import continuityRoutes from './routes/continuity';
import homeworkRoutes from './routes/homework';
import assessmentsRoutes from './routes/assessments';
import curriculumRoutes from './routes/curriculum';
import aiRoutes from './routes/ai';
import behaviourRoutes from './routes/behaviour';
import incidentsRoutes from './routes/incidents';
import rewardsRoutes from './routes/rewards';
import analyticsRoutes from './routes/analytics';
import notificationsRoutes from './routes/notifications';
import announcementsRoutes from './routes/announcements';
import gkRoutes from './routes/gk';

// Load root .env variables cleanly
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });
dotenv.config();

const app = express();
const PORT = parseInt(process.env.PORT || '5000', 10);
const CORS_ORIGIN = process.env.CORS_ORIGIN || 'http://localhost:5173';

app.use(
  cors({
    origin: CORS_ORIGIN.split(',').map((o) => o.trim()),
    credentials: true,
  })
);
app.use(express.json({ limit: '2mb' }));
app.use(cookieParser());

// Health Check Endpoint
app.get('/api/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'HUHC Aspire Express Backend',
    timestamp: new Date().toISOString(),
  });
});

// Register REST API Route Handlers
app.use('/api/auth', authRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/students', studentsRoutes);
app.use('/api/volunteers', volunteersRoutes);
app.use('/api/groups', groupsRoutes);
app.use('/api/matching', matchingRoutes);
app.use('/api/sessions', sessionsRoutes);
app.use('/api/continuity', continuityRoutes);
app.use('/api/homework', homeworkRoutes);
app.use('/api/assessments', assessmentsRoutes);
app.use('/api/curriculum', curriculumRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/behaviour', behaviourRoutes);
app.use('/api/incidents', incidentsRoutes);
app.use('/api/rewards', rewardsRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/announcements', announcementsRoutes);
app.use('/api/gk', gkRoutes);

// Serve built React Vite SPA in production when client/dist is available
const clientDistPath = path.resolve(__dirname, '../../client/dist');
if (fs.existsSync(clientDistPath)) {
  app.use(express.static(clientDistPath));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) {
      return next();
    }
    return res.sendFile(path.join(clientDistPath, 'index.html'));
  });
}

// API 404 fallback
app.use('/api/*', (_req, res) => {
  res.status(404).json({ error: 'API endpoint not found' });
});

app.listen(PORT, () => {
  console.log(`HUHC Aspire Express API Server listening on http://localhost:${PORT}`);
});

export default app;
