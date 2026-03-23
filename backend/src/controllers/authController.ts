import { Request, Response } from 'express';
import { body, validationResult } from 'express-validator';
import { AuthService } from '../services/AuthService';
import { AuthRequest } from '../middleware/auth';
import * as R from '../utils/response';

const authService = new AuthService();

export const registerValidation = [
  body('name').trim().notEmpty().withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email required'),
  body('password').isLength({ min: 8 }).withMessage('Password min 8 chars'),
];

export const loginValidation = [
  body('email').isEmail().normalizeEmail(),
  body('password').notEmpty(),
];

export async function register(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    R.badRequest(res, 'Validation failed', errors.array().map((e) => e.msg));
    return;
  }
  try {
    const { name, email, password } = req.body;
    const result = await authService.register(name, email, password);
    R.created(res, result, 'Account created successfully');
  } catch (err: any) {
    if (err.message === 'Email already registered') {
      R.badRequest(res, err.message);
    } else {
      R.serverError(res);
    }
  }
}

export async function login(req: Request, res: Response): Promise<void> {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    R.badRequest(res, 'Validation failed');
    return;
  }
  try {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    R.ok(res, result, 'Login successful');
  } catch (err: any) {
    if (err.message === 'Invalid credentials') {
      R.unauthorized(res, 'Invalid email or password');
    } else {
      R.serverError(res);
    }
  }
}

export async function getMe(req: AuthRequest, res: Response): Promise<void> {
  try {
    const profile = await authService.getProfile(req.userId!);
    R.ok(res, profile);
  } catch {
    R.notFound(res, 'User not found');
  }
}
