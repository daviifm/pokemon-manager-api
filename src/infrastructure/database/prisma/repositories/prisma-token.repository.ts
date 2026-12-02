// src/infrastructure/database/prisma/repositories/prisma-token.repository.ts
import {
  RefreshTokenRecord,
  TokenRepository,
} from '@domain/repositories/token-repository';
import { prisma } from '../client';
import { hashToken } from '../../token-hash';

export class PrismaTokenRepository implements TokenRepository {
  // ---------------------------------------------------------------- Refresh tokens

  async createRefreshToken(
    userId: string,
    token: string,
    expiresIn: Date,
  ): Promise<void> {
    await prisma.refreshToken.create({
      data: { userId, token: hashToken(token), expiresIn },
    });
  }

  async findRefreshToken(token: string): Promise<RefreshTokenRecord | null> {
    const row = await prisma.refreshToken.findUnique({
      where: { token: hashToken(token) },
    });
    return row
      ? {
          id: row.id,
          userId: row.userId,
          expiresIn: row.expiresIn,
          createdAt: row.createdAt,
        }
      : null;
  }

  async deleteRefreshTokenByUserId(userId: string): Promise<void> {
    await prisma.refreshToken.deleteMany({ where: { userId } });
  }

  // ---------------------------------------------------------------- Blacklist

  async invalidateToken(token: string, ttlInSeconds: number): Promise<void> {
    const now = new Date();

    // Expurgo automático: aproveita a escrita para apagar entradas já vencidas
    // (um token expirado é recusado pela própria assinatura; não precisa da lista).
    await prisma.invalidatedToken.deleteMany({
      where: { expiresAt: { lt: now } },
    });

    const expiresAt = new Date(
      now.getTime() + Math.max(ttlInSeconds, 0) * 1000,
    );
    await prisma.invalidatedToken.upsert({
      where: { token: hashToken(token) },
      create: { token: hashToken(token), expiresAt },
      update: { expiresAt },
    });
  }

  async isTokenInvalidated(token: string): Promise<boolean> {
    const entry = await prisma.invalidatedToken.findFirst({
      where: { token: hashToken(token), expiresAt: { gt: new Date() } },
      select: { id: true },
    });
    return entry !== null;
  }
}
