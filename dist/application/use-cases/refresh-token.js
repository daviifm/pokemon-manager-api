"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RefreshTokenUseCase = void 0;
// src/application/use-cases/refresh-token.ts
const unauthorized_error_1 = require("../../domain/errors/unauthorized-error.js");
const issue_token_pair_1 = require("./issue-token-pair");
const INVALID_REFRESH = 'Refresh token inválido ou expirado. Faça login novamente.';
// Rotação de tokens: o refresh token consumido é QUEIMADO (apagado do banco) e um
// par novo é emitido. Assim, cada refresh token só serve uma vez: se alguém roubar
// um que já foi usado, ele não funciona mais.
class RefreshTokenUseCase {
    tokenRepository;
    trainerRepository;
    tokenProvider;
    constructor(tokenRepository, trainerRepository, tokenProvider) {
        this.tokenRepository = tokenRepository;
        this.trainerRepository = trainerRepository;
        this.tokenProvider = tokenProvider;
    }
    async execute(refreshToken) {
        const stored = await this.tokenRepository.findRefreshToken(refreshToken);
        if (!stored) {
            throw new unauthorized_error_1.UnauthorizedError(INVALID_REFRESH);
        }
        // Queima o token consumido (válido ou expirado, ele não serve mais).
        await this.tokenRepository.deleteRefreshTokenByUserId(stored.userId);
        if (stored.expiresIn.getTime() < Date.now()) {
            throw new unauthorized_error_1.UnauthorizedError(INVALID_REFRESH);
        }
        // O perfil é relido do banco: quem foi promovido já recebe o token com o papel novo.
        const trainer = await this.trainerRepository.findById(stored.userId);
        if (!trainer) {
            throw new unauthorized_error_1.UnauthorizedError(INVALID_REFRESH);
        }
        return (0, issue_token_pair_1.issueTokenPair)(trainer, this.tokenProvider, this.tokenRepository);
    }
}
exports.RefreshTokenUseCase = RefreshTokenUseCase;
