// src/application/use-cases/issue-token-pair.ts
import { Trainer } from '@domain/entities/trainer';
import { TokenPair, TokenProvider } from '@domain/providers/token-provider';
import { TokenRepository } from '@domain/repositories/token-repository';

// Regra compartilhada pelo login e pela renovação: emite o access token (JWT de
// 15 min) e um refresh token novo, que fica registrado no banco.
export async function issueTokenPair(
  trainer: Trainer,
  tokenProvider: TokenProvider,
  tokenRepository: TokenRepository,
): Promise<TokenPair> {
  const accessToken = tokenProvider.generateAccessToken({
    sub: trainer.id,
    role: trainer.role,
  });
  const refresh = tokenProvider.generateRefreshToken();

  await tokenRepository.createRefreshToken(
    trainer.id,
    refresh.token,
    refresh.expiresIn,
  );

  return {
    accessToken,
    refreshToken: refresh.token,
    tokenType: 'Bearer',
    expiresIn: tokenProvider.accessTokenExpiresIn,
  };
}
