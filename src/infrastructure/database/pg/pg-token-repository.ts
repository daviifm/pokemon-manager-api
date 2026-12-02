// src/infrastructure/database/pg/pg-token-repository.ts
import {
  RefreshTokenRecord,
  TokenRepository,
} from '@domain/repositories/token-repository';
import { postgresPool } from './postgres-pool';
import { hashToken } from '../token-hash';

interface RefreshTokenRow {
  id: string;
  user_id: string;
  expires_in: Date;
  created_at: Date;
}

export class PgTokenRepository implements TokenRepository {
  async createRefreshToken(
    userId: string,
    token: string,
    expiresIn: Date,
  ): Promise<void> {
    await postgresPool.query(
      'INSERT INTO refresh_tokens (user_id, token, expires_in) VALUES ($1, $2, $3)',
      [userId, hashToken(token), expiresIn],
    );
  }

  async findRefreshToken(token: string): Promise<RefreshTokenRecord | null> {
    const result = await postgresPool.query<RefreshTokenRow>(
      'SELECT id, user_id, expires_in, created_at FROM refresh_tokens WHERE token = $1',
      [hashToken(token)],
    );
    const row = result.rows[0];
    return row
      ? {
          id: row.id,
          userId: row.user_id,
          expiresIn: row.expires_in,
          createdAt: row.created_at,
        }
      : null;
  }

  async deleteRefreshTokenByUserId(userId: string): Promise<void> {
    await postgresPool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [
      userId,
    ]);
  }

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    // Expurgo automático das entradas vencidas
    await postgresPool.query(
      'DELETE FROM invalidated_tokens WHERE expires_at < NOW()',
    );
    await postgresPool.query(
      `INSERT INTO invalidated_tokens (token, expires_at)
       VALUES ($1, NOW() + make_interval(secs => $2))
       ON CONFLICT (token) DO UPDATE SET expires_at = EXCLUDED.expires_at`,
      [hashToken(token), Math.max(ttlInSeconds, 0)],
    );
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    const result = await postgresPool.query(
      'SELECT 1 FROM invalidated_tokens WHERE token = $1 AND expires_at > NOW()',
      [hashToken(token)],
    );
    return (result.rowCount ?? 0) > 0;
  }
}
