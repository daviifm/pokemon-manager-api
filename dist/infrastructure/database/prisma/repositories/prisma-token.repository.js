"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PrismaTokenRepository = void 0;
const client_1 = require("../client");
const token_hash_1 = require("../../token-hash");
class PrismaTokenRepository {
    // ---------------------------------------------------------------- Refresh tokens
    async createRefreshToken(userId, token, expiresIn) {
        await client_1.prisma.refreshToken.create({
            data: { userId, token: (0, token_hash_1.hashToken)(token), expiresIn },
        });
    }
    async findRefreshToken(token) {
        const row = await client_1.prisma.refreshToken.findUnique({
            where: { token: (0, token_hash_1.hashToken)(token) },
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
    async deleteRefreshTokenByUserId(userId) {
        await client_1.prisma.refreshToken.deleteMany({ where: { userId } });
    }
    // ---------------------------------------------------------------- Blacklist
    async invalidateToken(token, ttlInSeconds) {
        const now = new Date();
        // Expurgo automático: aproveita a escrita para apagar entradas já vencidas
        // (um token expirado é recusado pela própria assinatura; não precisa da lista).
        await client_1.prisma.invalidatedToken.deleteMany({
            where: { expiresAt: { lt: now } },
        });
        const expiresAt = new Date(now.getTime() + Math.max(ttlInSeconds, 0) * 1000);
        await client_1.prisma.invalidatedToken.upsert({
            where: { token: (0, token_hash_1.hashToken)(token) },
            create: { token: (0, token_hash_1.hashToken)(token), expiresAt },
            update: { expiresAt },
        });
    }
    async isTokenInvalidated(token) {
        const entry = await client_1.prisma.invalidatedToken.findFirst({
            where: { token: (0, token_hash_1.hashToken)(token), expiresAt: { gt: new Date() } },
            select: { id: true },
        });
        return entry !== null;
    }
}
exports.PrismaTokenRepository = PrismaTokenRepository;
