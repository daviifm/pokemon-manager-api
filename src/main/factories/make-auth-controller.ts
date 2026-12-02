// src/main/factories/make-auth-controller.ts
import { AuthenticateTrainerUseCase } from '@application/use-cases/authenticate-trainer';
import { RegisterTrainerUseCase } from '@application/use-cases/register-trainer';
import { AuthController } from '@infrastructure/http/controllers/auth-controller';
import { makeHashProvider, makeTokenProvider } from './providers';
import { makeRepositories } from './repositories';

export function makeAuthController(): AuthController {
  const { trainerRepository, tokenRepository } = makeRepositories();
  const hashProvider = makeHashProvider();

  return new AuthController(
    new RegisterTrainerUseCase(trainerRepository, hashProvider),
    new AuthenticateTrainerUseCase(
      trainerRepository,
      hashProvider,
      makeTokenProvider(),
      tokenRepository,
    ),
  );
}
