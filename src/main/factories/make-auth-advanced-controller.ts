// src/main/factories/make-auth-advanced-controller.ts
import { GetCurrentUserUseCase } from '@application/use-cases/get-current-user';
import { LogoutUseCase } from '@application/use-cases/logout';
import { RefreshTokenUseCase } from '@application/use-cases/refresh-token';
import { AuthAdvancedController } from '@infrastructure/http/controllers/auth-advanced-controller';
import { makeTokenProvider } from './providers';
import { makeRepositories } from './repositories';

export function makeAuthAdvancedController(): AuthAdvancedController {
  const { trainerRepository, tokenRepository } = makeRepositories();
  const tokenProvider = makeTokenProvider();

  return new AuthAdvancedController(
    new GetCurrentUserUseCase(trainerRepository),
    new RefreshTokenUseCase(tokenRepository, trainerRepository, tokenProvider),
    new LogoutUseCase(tokenRepository, tokenProvider),
  );
}
