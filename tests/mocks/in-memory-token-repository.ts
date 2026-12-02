// tests/mocks/in-memory-token-repository.ts
// Implementação em memória da interface TokenRepository (Refresh Tokens + Blacklist).
import { randomUUID } from 'node:crypto';
import { RefreshTokenRecord, TokenRepository } from '@domain/repositories/token-repository';

interface StoredRefreshToken extends RefreshTokenRecord {
  token: string;
}

export class InMemoryTokenRepository implements TokenRepository {
  public refreshTokens: StoredRefreshToken[] = [];
  public blacklist: { token: string; expiresAt: number }[] = [];

  async createRefreshToken(userId: string, token: string, expiresIn: Date): Promise<void> {
    this.refreshTokens.push({ id: randomUUID(), token, userId, expiresIn, createdAt: new Date() });
  }

  async findRefreshToken(token: string): Promise<RefreshTokenRecord | null> {
    return this.refreshTokens.find((item) => item.token === token) ?? null;
  }

  async deleteRefreshTokenByUserId(userId: string): Promise<void> {
    this.refreshTokens = this.refreshTokens.filter((item) => item.userId !== userId);
  }

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    const now = Date.now();
    this.blacklist = this.blacklist.filter((item) => item.expiresAt > now); // expurgo
    this.blacklist.push({ token, expiresAt: now + ttlInSeconds * 1000 });
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    return this.blacklist.some((item) => item.token === token && item.expiresAt > Date.now());
  }
}
