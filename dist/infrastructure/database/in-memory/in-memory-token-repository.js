"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.InMemoryTokenRepository = void 0;
// src/infrastructure/database/in-memory/in-memory-token-repository.ts
const node_crypto_1 = require("node:crypto");
const token_hash_1 = require("../token-hash");
class InMemoryTokenRepository {
    // chave = hash do token
    refreshTokens = new Map();
    blacklist = new Map(); // hash -> expira em (ms)
    async createRefreshToken(userId, token, expiresIn) {
        this.refreshTokens.set((0, token_hash_1.hashToken)(token), {
            id: (0, node_crypto_1.randomUUID)(),
            userId,
            expiresIn,
            createdAt: new Date(),
        });
    }
    async findRefreshToken(token) {
        return this.refreshTokens.get((0, token_hash_1.hashToken)(token)) ?? null;
    }
    async deleteRefreshTokenByUserId(userId) {
        for (const [key, record] of this.refreshTokens) {
            if (record.userId === userId)
                this.refreshTokens.delete(key);
        }
    }
    async invalidateToken(token, ttlInSeconds) {
        const now = Date.now();
        for (const [key, expiresAt] of this.blacklist) {
            if (expiresAt < now)
                this.blacklist.delete(key); // expurgo automático
        }
        this.blacklist.set((0, token_hash_1.hashToken)(token), now + Math.max(ttlInSeconds, 0) * 1000);
    }
    async isTokenInvalidated(token) {
        const expiresAt = this.blacklist.get((0, token_hash_1.hashToken)(token));
        return expiresAt !== undefined && expiresAt > Date.now();
    }
}
exports.InMemoryTokenRepository = InMemoryTokenRepository;
