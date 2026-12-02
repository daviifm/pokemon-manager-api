// src/application/use-cases/logout.ts
import { TokenProvider } from '@domain/providers/token-provider';
import { TokenRepository } from '@domain/repositories/token-repository';

export interface LogoutInput {
  userId: string;
  accessToken: string; // o JWT usado nesta requisição
}

// Encerra a sessão. Um JWT continua válido até expirar (é stateless), então:
// 1. o access token atual entra na BLACKLIST até o fim da validade dele;
// 2. os refresh tokens do treinador são apagados (não dá mais para renovar).
export class LogoutUseCase {
  constructor(
    private readonly tokenRepository: TokenRepository,
    private readonly tokenProvider: TokenProvider,
  ) {}

  async execute({ userId, accessToken }: LogoutInput): Promise<void> {
    const { exp } = this.tokenProvider.verifyAccessToken(accessToken);
    const ttlInSeconds = exp - Math.floor(Date.now() / 1000);

    await this.tokenRepository.invalidateToken(accessToken, ttlInSeconds);
    await this.tokenRepository.deleteRefreshTokenByUserId(userId);
  }
}
