"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.issueTokenPair = issueTokenPair;
// Regra compartilhada pelo login e pela renovação: emite o access token (JWT de
// 15 min) e um refresh token novo, que fica registrado no banco.
async function issueTokenPair(trainer, tokenProvider, tokenRepository) {
    const accessToken = tokenProvider.generateAccessToken({
        sub: trainer.id,
        role: trainer.role,
    });
    const refresh = tokenProvider.generateRefreshToken();
    await tokenRepository.createRefreshToken(trainer.id, refresh.token, refresh.expiresIn);
    return {
        accessToken,
        refreshToken: refresh.token,
        tokenType: 'Bearer',
        expiresIn: tokenProvider.accessTokenExpiresIn,
    };
}
