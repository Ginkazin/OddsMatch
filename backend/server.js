import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import { connectDB } from './config/db.js';
import authRoutes from './routes/auth.js';
import oddsRoutes from './routes/odds.js';
import helmet from 'helmet';

const app = express();

// --- Middlewares globais ---
app.use(helmet()); // Adiciona cabeçalhos de segurança HTTP
app.use(
  cors({
    origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  })
);
app.use(express.json());

 // --- Limitação de taxa (rate limiting) ---
const apilimiter = rateLimit({
  windowMs: 60 * 1000, // 15 minutos
  max: 30 , // 30 requisições por minuto
  message: { message: 'Muitas requisições. Tente novamente em alguns minutos.' },
  standardHeaders: true,
  legacyHeaders: false,
});

app.use('/api/odds', apilimiter, oddsRoutes);

// --- Rotas ---
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/api/auth', apilimiter, authRoutes);

// 404 para rotas não encontradas
app.use((req, res) => {
  res.status(404).json({ message: 'Rota não encontrada.' });
});

// Handler de erro genérico (captura erros não tratados nas rotas)
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Erro interno do servidor.' });
});

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Servidor rodando na porta ${PORT}`);
  });
}

start();
