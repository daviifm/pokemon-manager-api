// tests/unit/authenticate-trainer.use-case.spec.ts
import { AuthenticateTrainerUseCase } from '@application/use-cases/authenticate-trainer';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { makeTrainer } from '../helpers/factories';
import { makeTestTokenProvider } from '../helpers/token-provider';
import { FakeHashProvider } from '../mocks/fake-hash-provider';
import { InMemoryTokenRepository } from '../mocks/in-memory-token-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('AuthenticateTrainerUseCase (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let tokenRepository: InMemoryTokenRepository;
  const tokenProvider = makeTestTokenProvider();
  let sut: AuthenticateTrainerUseCase;

  beforeEach(async () => {
    trainerRepository = new InMemoryTrainerRepository();
    tokenRepository = new InMemoryTokenRepository();
    sut = new AuthenticateTrainerUseCase(
      trainerRepository,
      new FakeHashProvider(),
      tokenProvider,
      tokenRepository,
    );
    await trainerRepository.create(
      makeTrainer({ email: 'ash@pallet.com', passwordHash: 'hashed_pikachu123' }),
    );
  });

  it('deve autenticar e devolver access token (JWT) + refresh token guardado no banco', async () => {
    const { trainer, tokens } = await sut.execute({
      email: 'ash@pallet.com',
      password: 'pikachu123',
    });

    expect(tokens.tokenType).toBe('Bearer');
    expect(tokens.expiresIn).toBe('15m');
    const payload = tokenProvider.verifyAccessToken(tokens.accessToken);
    expect(payload.sub).toBe(trainer.id);
    expect(payload.role).toBe('TRAINER');
    // O refresh token foi registrado para o treinador
    expect(tokenRepository.refreshTokens).toHaveLength(1);
    expect(tokenRepository.refreshTokens[0].userId).toBe(trainer.id);
    expect(tokenRepository.refreshTokens[0].token).toBe(tokens.refreshToken);
  });

  it('deve recusar senha errada com 401', async () => {
    await expect(
      sut.execute({ email: 'ash@pallet.com', password: 'errada123' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
    expect(tokenRepository.refreshTokens).toHaveLength(0);
  });

  it('deve usar a MESMA mensagem para e-mail inexistente e senha errada (anti-enumeração)', async () => {
    const wrongPassword = sut.execute({ email: 'ash@pallet.com', password: 'errada123' });
    const unknownEmail = sut.execute({ email: 'ninguem@pallet.com', password: 'pikachu123' });

    await expect(wrongPassword).rejects.toThrow('E-mail ou senha inválidos');
    await expect(unknownEmail).rejects.toThrow('E-mail ou senha inválidos');
  });

  it('deve recusar o login de treinador antigo, sem senha cadastrada', async () => {
    await trainerRepository.create(makeTrainer({ email: 'antigo@pallet.com', passwordHash: null }));

    await expect(
      sut.execute({ email: 'antigo@pallet.com', password: 'qualquer123' }),
    ).rejects.toBeInstanceOf(UnauthorizedError);
  });
});
