"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.LogoutUseCase = void 0;
// Encerra a sessão. Um JWT continua válido até expirar (é stateless), então:
// 1. o access token atual entra na BLACKLIST até o fim da validade dele;
// 2. os refresh tokens do treinador são apagados (não dá mais para renovar).
class LogoutUseCase {
    tokenRepository;
    tokenProvider;
    constructor(tokenRepository, tokenProvider) {
        this.tokenRepository = tokenRepository;
        this.tokenProvider = tokenProvider;
    }
    async execute({ userId, accessToken }) {
        const { exp } = this.tokenProvider.verifyAccessToken(accessToken);
        const ttlInSeconds = exp - Math.floor(Date.now() / 1000);
        await this.tokenRepository.invalidateToken(accessToken, ttlInSeconds);
        await this.tokenRepository.deleteRefreshTokenByUserId(userId);
    }
}
exports.LogoutUseCase = LogoutUseCase;
