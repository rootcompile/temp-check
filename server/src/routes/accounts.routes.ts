import { Router } from 'express';
import { body, param } from 'express-validator';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { AppError } from '../middleware/error.middleware.js';

const router = Router();
router.use(authenticate);

const createValidation = [
  body('institutionName').trim().notEmpty().withMessage('Institution name required'),
  body('accountName').optional().trim(),
  body('accountType').optional().trim(),
  body('mask').optional().trim().isLength({ max: 10 }),
];

router.get('/', async (req, res, next) => {
  try {
    const accounts = await prisma.account.findMany({
      where: { userId: req.user!.userId, isActive: true },
      orderBy: { linkedAt: 'desc' },
    });
    res.json(
      accounts.map((a) => ({
        ...a,
        currentBalance: a.currentBalance == null ? 0 : Number(a.currentBalance),
