// src/application/use-cases/authenticate-trainer.ts
import { Trainer } from '@domain/entities/trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { HashProvider } from '@domain/providers/hash-provider';
import { TokenPair, TokenProvider } from '@domain/providers/token-provider';
import { TokenRepository } from '@domain/repositories/token-repository';
import { TrainerRepository } from '@domain/repositories/trainer-repository';
import { LoginDTO } from '@application/dtos/trainer-dtos';
import { issueTokenPair } from './issue-token-pair';

export interface AuthenticateResult {
  trainer: Trainer;
  tokens: TokenPair;
}

// Mesma mensagem para "e-mail não existe" e "senha errada": assim um atacante
// não descobre quais e-mails estão cadastrados (enumeração de usuários - OWASP).
const INVALID_CREDENTIALS = 'E-mail ou senha inválidos';

export class AuthenticateTrainerUseCase {
  constructor(
    private readonly trainerRepository: TrainerRepository,
    private readonly hashProvider: HashProvider,
    private readonly tokenProvider: TokenProvider,
    private readonly tokenRepository: TokenRepository,
  ) {}

  async execute({ email, password }: LoginDTO): Promise<AuthenticateResult> {
    const trainer = await this.trainerRepository.findByEmail(email);

    // Treinador sem senha = cadastrado antes da Entrega 3: não consegue logar.
    if (!trainer || !trainer.passwordHash) {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }

    const passwordMatches = await this.hashProvider.compareHash(
      password,
      trainer.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedError(INVALID_CREDENTIALS);
    }

    // Emite o par e registra o refresh token no banco (uma nova sessão).
    const tokens = await issueTokenPair(
      trainer,
      this.tokenProvider,
      this.tokenRepository,
    );
    return { trainer, tokens };
  }
}
