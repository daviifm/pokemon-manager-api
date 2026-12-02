// src/infrastructure/database/in-memory/in-memory-token-repository.ts
import { randomUUID } from 'node:crypto';
import {
  RefreshTokenRecord,
  TokenRepository,
} from '@domain/repositories/token-repository';
import { hashToken } from '../token-hash';

export class InMemoryTokenRepository implements TokenRepository {
  // chave = hash do token
  private refreshTokens = new Map<string, RefreshTokenRecord>();
  private blacklist = new Map<string, number>(); // hash -> expira em (ms)

  async createRefreshToken(
    userId: string,
    token: string,
    expiresIn: Date,
  ): Promise<void> {
    this.refreshTokens.set(hashToken(token), {
      id: randomUUID(),
      userId,
      expiresIn,
      createdAt: new Date(),
    });
  }

  async findRefreshToken(token: string): Promise<RefreshTokenRecord | null> {
    return this.refreshTokens.get(hashToken(token)) ?? null;
  }

  async deleteRefreshTokenByUserId(userId: string): Promise<void> {
    for (const [key, record] of this.refreshTokens) {
      if (record.userId === userId) this.refreshTokens.delete(key);
    }
  }

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    const now = Date.now();
    for (const [key, expiresAt] of this.blacklist) {
      if (expiresAt < now) this.blacklist.delete(key); // expurgo automático
    }
    this.blacklist.set(
      hashToken(token),
      now + Math.max(ttlInSeconds, 0) * 1000,
    );
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    const expiresAt = this.blacklist.get(hashToken(token));
    return expiresAt !== undefined && expiresAt > Date.now();
  }
}
