import { Router } from 'express';
import { body, param } from 'express-validator';
import { prisma } from '../lib/prisma.js';
import { authenticate } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { AppError } from '../middleware/error.middleware.js';

const router = Router();
router.use(authenticate);

const createValidation = [
  body('name').trim().notEmpty().withMessage('Name required').isLength({ max: 255 }),
  body('category').trim().notEmpty().withMessage('Category required').isLength({ max: 100 }),
  body('amount').isFloat({ min: 0 }).withMessage('Valid positive amount required'),
  body('period').optional().isIn(['weekly', 'biweekly', 'monthly', 'yearly']),
  body('startDate').isISO8601().withMessage('Valid start date required'),
  body('endDate').optional().isISO8601(),
];

const updateValidation = [
  param('id').isUUID().withMessage('Valid budget ID required'),
  body('name').optional().trim().isLength({ max: 255 }),
  body('amount').optional().isFloat({ min: 0 }),
  body('endDate').optional({ values: 'falsy' }).isISO8601(),
];

router.get('/', async (req, res, next) => {
  try {
    const budgets = await prisma.budget.findMany({
      where: { userId: req.user!.userId },
      orderBy: { startDate: 'desc' },
    });
    res.json(budgets);
  } catch (err) {
    next(err);
  }
