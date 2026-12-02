// src/application/use-cases/refresh-token.ts
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { TokenPair, TokenProvider } from '@domain/providers/token-provider';
import { TokenRepository } from '@domain/repositories/token-repository';
import { TrainerRepository } from '@domain/repositories/trainer-repository';
import { issueTokenPair } from './issue-token-pair';

const INVALID_REFRESH =
  'Refresh token inválido ou expirado. Faça login novamente.';

// Rotação de tokens: o refresh token consumido é QUEIMADO (apagado do banco) e um
// par novo é emitido. Assim, cada refresh token só serve uma vez: se alguém roubar
// um que já foi usado, ele não funciona mais.
export class RefreshTokenUseCase {
  constructor(
    private readonly tokenRepository: TokenRepository,
    private readonly trainerRepository: TrainerRepository,
    private readonly tokenProvider: TokenProvider,
  ) {}

  async execute(refreshToken: string): Promise<TokenPair> {
    const stored = await this.tokenRepository.findRefreshToken(refreshToken);
    if (!stored) {
      throw new UnauthorizedError(INVALID_REFRESH);
    }

    // Queima o token consumido (válido ou expirado, ele não serve mais).
    await this.tokenRepository.deleteRefreshTokenByUserId(stored.userId);

    if (stored.expiresIn.getTime() < Date.now()) {
      throw new UnauthorizedError(INVALID_REFRESH);
    }

    // O perfil é relido do banco: quem foi promovido já recebe o token com o papel novo.
    const trainer = await this.trainerRepository.findById(stored.userId);
    if (!trainer) {
      throw new UnauthorizedError(INVALID_REFRESH);
    }

    return issueTokenPair(trainer, this.tokenProvider, this.tokenRepository);
  }
}
