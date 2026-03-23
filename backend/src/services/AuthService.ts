import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/UserRepository';
import { PortfolioRepository } from '../repositories/PortfolioRepository';
import { signToken } from '../utils/jwt';

export class AuthService {
  private userRepo = new UserRepository();
  private portfolioRepo = new PortfolioRepository();

  async register(name: string, email: string, password: string) {
    const exists = await this.userRepo.emailExists(email);
    if (exists) throw new Error('Email already registered');

    const hash = await bcrypt.hash(password, 12);
    const user = await this.userRepo.create(name, email, hash);

    // Auto-create portfolio with $50k virtual balance
    await this.portfolioRepo.findOrCreateByUserId(user.id);

    const token = signToken({ userId: user.id, email: user.email });
    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
    };
  }

  async login(email: string, password: string) {
    const user = await this.userRepo.findByEmail(email);
    if (!user) throw new Error('Invalid credentials');

    const valid = await bcrypt.compare(password, user.password_hash);
    if (!valid) throw new Error('Invalid credentials');

    const token = signToken({ userId: user.id, email: user.email });
    return {
      token,
      user: { id: user.id, name: user.name, email: user.email, createdAt: user.created_at },
    };
  }

  async getProfile(userId: string) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error('User not found');
    return { id: user.id, name: user.name, email: user.email, createdAt: user.created_at };
  }
}
