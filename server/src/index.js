import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes/api.js';
import { startReminderAndExpiryScheduler } from './jobs/scheduler.js';
import { isSupabaseConfigured } from './config/supabase.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

app.use('/api', apiRoutes);

app.listen(PORT, () => {
  console.log(`Neuramed API running on http://localhost:${PORT}`);
  console.log(`Mode: ${isSupabaseConfigured ? 'Supabase Connected' : 'Demo Mode (In-Memory Store)'}`);
  startReminderAndExpiryScheduler();
});
