"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PgTokenRepository = void 0;
const postgres_pool_1 = require("./postgres-pool");
const token_hash_1 = require("../token-hash");
class PgTokenRepository {
    async createRefreshToken(userId, token, expiresIn) {
        await postgres_pool_1.postgresPool.query('INSERT INTO refresh_tokens (user_id, token, expires_in) VALUES ($1, $2, $3)', [userId, (0, token_hash_1.hashToken)(token), expiresIn]);
    }
    async findRefreshToken(token) {
        const result = await postgres_pool_1.postgresPool.query('SELECT id, user_id, expires_in, created_at FROM refresh_tokens WHERE token = $1', [(0, token_hash_1.hashToken)(token)]);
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
    async deleteRefreshTokenByUserId(userId) {
        await postgres_pool_1.postgresPool.query('DELETE FROM refresh_tokens WHERE user_id = $1', [
            userId,
        ]);
    }
    async invalidateToken(token, ttlInSeconds) {
        // Expurgo automático das entradas vencidas
        await postgres_pool_1.postgresPool.query('DELETE FROM invalidated_tokens WHERE expires_at < NOW()');
        await postgres_pool_1.postgresPool.query(`INSERT INTO invalidated_tokens (token, expires_at)
       VALUES ($1, NOW() + make_interval(secs => $2))
       ON CONFLICT (token) DO UPDATE SET expires_at = EXCLUDED.expires_at`, [(0, token_hash_1.hashToken)(token), Math.max(ttlInSeconds, 0)]);
    }
    async isTokenInvalidated(token) {
        const result = await postgres_pool_1.postgresPool.query('SELECT 1 FROM invalidated_tokens WHERE token = $1 AND expires_at > NOW()', [(0, token_hash_1.hashToken)(token)]);
        return (result.rowCount ?? 0) > 0;
    }
}
exports.PgTokenRepository = PgTokenRepository;
