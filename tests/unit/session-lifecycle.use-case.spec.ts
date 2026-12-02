// tests/unit/session-lifecycle.use-case.spec.ts
// Ciclo de vida da sessão: perfil atual, rotação de refresh token e logout (blacklist).
import { GetCurrentUserUseCase } from '@application/use-cases/get-current-user';
import { LogoutUseCase } from '@application/use-cases/logout';
import { RefreshTokenUseCase } from '@application/use-cases/refresh-token';
import { UnauthorizedError } from '@domain/errors/unauthorized-error';
import { makeTrainer } from '../helpers/factories';
import { makeTestTokenProvider } from '../helpers/token-provider';
import { InMemoryTokenRepository } from '../mocks/in-memory-token-repository';
import { InMemoryTrainerRepository } from '../mocks/in-memory-trainer-repository';

describe('Ciclo de vida da sessão (Unit)', () => {
  let trainerRepository: InMemoryTrainerRepository;
  let tokenRepository: InMemoryTokenRepository;
  const tokenProvider = makeTestTokenProvider();

  beforeEach(() => {
    trainerRepository = new InMemoryTrainerRepository();
    tokenRepository = new InMemoryTokenRepository();
  });

  describe('RefreshTokenUseCase', () => {
    it('deve emitir um par novo e QUEIMAR o refresh token consumido (rotação)', async () => {
      const trainer = makeTrainer();
      await trainerRepository.create(trainer);
      const old = tokenProvider.generateRefreshToken();
      await tokenRepository.createRefreshToken(trainer.id, old.token, old.expiresIn);
      const sut = new RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider);

      const pair = await sut.execute(old.token);

      expect(pair.refreshToken).not.toBe(old.token);
      expect(tokenProvider.verifyAccessToken(pair.accessToken).sub).toBe(trainer.id);
      expect(await tokenRepository.findRefreshToken(old.token)).toBeNull(); // queimado
      expect(await tokenRepository.findRefreshToken(pair.refreshToken)).not.toBeNull();
      // Reusar o token antigo falha
      await expect(sut.execute(old.token)).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it('deve reler o perfil do banco (promoção vale no próximo refresh)', async () => {
      const trainer = makeTrainer();
      await trainerRepository.create(trainer);
      const old = tokenProvider.generateRefreshToken();
      await tokenRepository.createRefreshToken(trainer.id, old.token, old.expiresIn);
      await trainerRepository.update(trainer.with({ role: 'GYM_LEADER' }));
      const sut = new RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider);

      const pair = await sut.execute(old.token);

      expect(tokenProvider.verifyAccessToken(pair.accessToken).role).toBe('GYM_LEADER');
    });

    it('deve recusar refresh token inexistente', async () => {
      const sut = new RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider);
      await expect(sut.execute('token-que-nao-existe')).rejects.toBeInstanceOf(UnauthorizedError);
    });

    it('deve recusar (e apagar) refresh token expirado', async () => {
      const trainer = makeTrainer();
      await trainerRepository.create(trainer);
      await tokenRepository.createRefreshToken(trainer.id, 'expirado', new Date(Date.now() - 1000));
      const sut = new RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider);

      await expect(sut.execute('expirado')).rejects.toBeInstanceOf(UnauthorizedError);
      expect(tokenRepository.refreshTokens).toHaveLength(0);
    });

    it('deve recusar refresh token de treinador que não existe mais', async () => {
      const valid = tokenProvider.generateRefreshToken();
      await tokenRepository.createRefreshToken('id-apagado', valid.token, valid.expiresIn);
      const sut = new RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider);

      await expect(sut.execute(valid.token)).rejects.toBeInstanceOf(UnauthorizedError);
    });
  });

  describe('LogoutUseCase', () => {
    it('deve colocar o access token na blacklist e apagar os refresh tokens', async () => {
      const trainer = makeTrainer();
      const accessToken = tokenProvider.generateAccessToken({ sub: trainer.id, role: 'TRAINER' });
      const refresh = tokenProvider.generateRefreshToken();
      await tokenRepository.createRefreshToken(trainer.id, refresh.token, refresh.expiresIn);
      const sut = new LogoutUseCase(tokenRepository, tokenProvider);

      await sut.execute({ userId: trainer.id, accessToken });

      expect(await tokenRepository.isTokenInvalidated(accessToken)).toBe(true);
      expect(tokenRepository.refreshTokens).toHaveLength(0);
      // O TTL da blacklist acompanha a validade do token (~15 min)
      const ttlMs = tokenRepository.blacklist[0].expiresAt - Date.now();
      expect(ttlMs).toBeGreaterThan(14 * 60 * 1000);
      expect(ttlMs).toBeLessThanOrEqual(15 * 60 * 1000);
    });
  });

  describe('GetCurrentUserUseCase', () => {
    it('deve devolver o treinador logado', async () => {
      const trainer = makeTrainer();
      await trainerRepository.create(trainer);
      const sut = new GetCurrentUserUseCase(trainerRepository);

      await expect(sut.execute(trainer.id)).resolves.toBe(trainer);
    });

    it('deve recusar com 401 se o treinador do token não existe mais', async () => {
      const sut = new GetCurrentUserUseCase(trainerRepository);
      await expect(sut.execute('id-apagado')).rejects.toBeInstanceOf(UnauthorizedError);
    });
  });
});
