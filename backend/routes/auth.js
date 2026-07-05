import { Router } from 'express';
import jwt from 'jsonwebtoken';
import { body, validationResult } from 'express-validator';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

function generateToken(userId) {
  return jwt.sign({ userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
}

// POST /api/auth/register
router.post(
  '/register',
  [
    body('name').trim().isLength({ min: 2 }).withMessage('Nome deve ter pelo menos 2 caracteres.'),
    body('email').isEmail().withMessage('Email inválido.'),
    body('password').isLength({ min: 8 }).withMessage('Senha deve ter pelo menos 8 caracteres.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg, errors: errors.array() });
    }

    const { name, email, password } = req.body;

    try {
      const existingUser = await User.findOne({ email });
      if (existingUser) {
        return res.status(409).json({ message: 'Este email já está cadastrado.' });
      }

      const user = await User.create({ name, email, password });
      const token = generateToken(user._id);

      return res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email, plan: user.plan },
      });
    } catch (error) {
      console.error('Erro no registro:', error);
      return res.status(500).json({ message: 'Erro interno ao criar conta.' });
    }
  }
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('email').isEmail().withMessage('Email inválido.'),
    body('password').notEmpty().withMessage('Senha é obrigatória.'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ message: errors.array()[0].msg });
    }

    const { email, password } = req.body;

    try {
      // +password porque o schema exclui a senha por padrão
      const user = await User.findOne({ email }).select('+password');

      // Mensagem genérica de propósito: não revela se o email existe ou não
      if (!user || !(await user.comparePassword(password))) {
        return res.status(401).json({ message: 'Email ou senha incorretos.' });
      }

      const token = generateToken(user._id);

      return res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, plan: user.plan },
      });
    } catch (error) {
      console.error('Erro no login:', error);
      return res.status(500).json({ message: 'Erro interno ao autenticar.' });
    }
  }
);

// GET /api/auth/me - retorna dados do usuário autenticado
router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: 'Usuário não encontrado.' });
    }
    return res.json({ user: { id: user._id, name: user.name, email: user.email, plan: user.plan } });
  } catch (error) {
    return res.status(500).json({ message: 'Erro ao buscar usuário.' });
  }
});

export default router;
