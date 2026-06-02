import { Router } from 'express';
import { body, param, query } from 'express-validator';
import { prisma } from '../lib/prisma.js';
import { authenticate, requireAdmin } from '../middleware/auth.middleware.js';
import { validate } from '../middleware/validate.middleware.js';
import { AppError } from '../middleware/error.middleware.js';
import { updateOnChainLoanStatus } from '../blockchain/blockchain.service.js';
import { logAudit } from '../services/audit.service.js';

const router = Router();
router.use(authenticate);
router.use(requireAdmin);

router.get('/users', async (_req, res, next) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, walletAddress: true, email: true, firstName: true, lastName: true, role: true, isActive: true, createdAt: true },
      orderBy: { createdAt: 'desc' },
    });
    res.json(users);
  } catch (err) {
    next(err);
  }
});

router.get('/loans', async (req, res, next) => {
  try {
    const { status } = req.query;
    const where = status ? { status: String(status) } : {};
    const loans = await prisma.loan.findMany({
      where,
      orderBy: { appliedAt: 'desc' },
      include: {
        user: { select: { id: true, walletAddress: true, email: true, firstName: true, lastName: true } },
      },
    });
    res.json(loans);
  } catch (err) {
    next(err);
  }
});

router.get('/risk-scores', async (req, res, next) => {
  try {
    const limit = Math.min(parseInt(String(req.query.limit || 100), 10) || 100, 500);
    const results = await prisma.loanEligibilityResult.findMany({
      orderBy: { createdAt: 'desc' },
      take: limit,
    });
    const withUser = await Promise.all(
      results.map(async (r) => {
        const user = await prisma.user.findUnique({
          where: { id: r.userId },
          select: { walletAddress: true, email: true, firstName: true, lastName: true },
        });
        return {
          ...r,
          user,
