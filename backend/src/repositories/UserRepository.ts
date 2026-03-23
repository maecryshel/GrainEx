import { query, queryOne } from '../utils/db';
import { UserModel } from '../models/types';

export class UserRepository {
  async findById(id: string): Promise<UserModel | null> {
    return queryOne<UserModel>(
      'SELECT * FROM users WHERE id = $1',
      [id]
    );
  }

  async findByEmail(email: string): Promise<UserModel | null> {
    return queryOne<UserModel>(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );
  }

  async create(name: string, email: string, passwordHash: string): Promise<UserModel> {
    const rows = await query<UserModel>(
      `INSERT INTO users (name, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING *`,
      [name, email, passwordHash]
    );
    return rows[0];
  }

  async emailExists(email: string): Promise<boolean> {
    const row = await queryOne<{ count: string }>(
      'SELECT COUNT(*) as count FROM users WHERE email = $1',
      [email]
    );
    return parseInt(row?.count ?? '0') > 0;
  }
}
